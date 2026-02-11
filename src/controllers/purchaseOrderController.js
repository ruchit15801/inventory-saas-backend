const purchaseOrderService = require('../services/purchaseOrderService');

exports.createPurchaseOrder = async (req, res, next) => {
  try {
    const purchaseOrder = await purchaseOrderService.createPurchaseOrder(
      req.body,
      req.tenantId
    );
    res.status(201).json({
      success: true,
      data: purchaseOrder,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getPurchaseOrders = async (req, res, next) => {
  try {
    const purchaseOrders = await purchaseOrderService.getPurchaseOrders(
      req.tenantId,
      req.query
    );
    res.status(200).json({
      success: true,
      data: purchaseOrders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.receivePurchaseOrder = async (req, res, next) => {
  try {
    const { receivedItems } = req.body;
    const purchaseOrder = await purchaseOrderService.receivePurchaseOrder(
      req.params.id,
      receivedItems,
      req.tenantId
    );
    res.status(200).json({
      success: true,
      data: purchaseOrder,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
