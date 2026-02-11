const mongoose = require('mongoose');
const PurchaseOrder = require('../models/PurchaseOrder');
const Supplier = require('../models/Supplier');
const ProductVariant = require('../models/ProductVariant');
const stockService = require('./stockService');

exports.createPurchaseOrder = async (poData, tenantId) => {
  // Verify supplier belongs to tenant
  const supplier = await Supplier.findOne({
    _id: poData.supplierId,
    tenantId,
  });
  if (!supplier) {
    throw new Error('Supplier not found');
  }

  // Validate variants belong to tenant
  for (const item of poData.items) {
    const variant = await ProductVariant.findOne({
      _id: item.variantId,
      tenantId,
    });
    if (!variant) {
      throw new Error(`Variant ${item.variantId} not found`);
    }
  }

  // Calculate total amount
  const totalAmount = poData.items.reduce(
    (sum, item) => sum + item.expectedPrice * item.quantity,
    0
  );

  const purchaseOrder = await PurchaseOrder.create({
    ...poData,
    totalAmount,
    tenantId,
    status: 'Draft',
  });

  return purchaseOrder;
};

exports.getPurchaseOrders = async (tenantId, filters = {}) => {
  const query = { tenantId, ...filters };
  const purchaseOrders = await PurchaseOrder.find(query)
    .populate('supplierId', 'name contactName email phone')
    .populate('items.variantId', 'sku attributes')
    .sort({ createdAt: -1 });
  return purchaseOrders;
};

exports.getPurchaseOrderById = async (poId, tenantId) => {
  const purchaseOrder = await PurchaseOrder.findOne({ _id: poId, tenantId })
    .populate('supplierId', 'name contactName email phone')
    .populate('items.variantId', 'sku attributes');
  if (!purchaseOrder) {
    throw new Error('Purchase order not found');
  }
  return purchaseOrder;
};

exports.receivePurchaseOrder = async (poId, receivedItems, tenantId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const purchaseOrder = await PurchaseOrder.findOne({
      _id: poId,
      tenantId,
    }).session(session);

    if (!purchaseOrder) {
      throw new Error('Purchase order not found');
    }

    if (purchaseOrder.status === 'Received') {
      throw new Error('Purchase order already received');
    }

    // Update items with received quantities and actual prices
    for (const receivedItem of receivedItems) {
      const item = purchaseOrder.items.id(receivedItem.itemId);
      if (!item) {
        throw new Error(`Item ${receivedItem.itemId} not found in purchase order`);
      }

      const receivedQty = receivedItem.receivedQuantity || item.quantity;
      const actualPrice = receivedItem.actualPrice || item.expectedPrice;

      if (receivedQty > item.quantity - item.receivedQuantity) {
        throw new Error(`Received quantity exceeds remaining quantity for item ${item._id}`);
      }

      item.receivedQuantity += receivedQty;
      if (receivedItem.actualPrice !== undefined) {
        item.actualPrice = actualPrice;
      }

      // Increment stock
      await stockService.adjustStock(
        item.variantId,
        receivedQty,
        'purchase',
        tenantId,
        purchaseOrder._id,
        'PurchaseOrder',
        `PO received: ${receivedQty} units`
      );
    }

    // Check if all items are fully received
    const allReceived = purchaseOrder.items.every(
      (item) => item.receivedQuantity >= item.quantity
    );

    if (allReceived) {
      purchaseOrder.status = 'Received';
    } else {
      purchaseOrder.status = 'Confirmed';
    }

    await purchaseOrder.save({ session });
    await session.commitTransaction();

    return purchaseOrder;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};
