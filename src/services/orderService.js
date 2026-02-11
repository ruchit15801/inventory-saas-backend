const mongoose = require('mongoose');
const Order = require('../models/Order');
const ProductVariant = require('../models/ProductVariant');
const generateOrderNumber = require('../utils/generateOrderNumber');
const stockService = require('./stockService');

exports.createOrder = async (orderData, tenantId) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        let orderNumber;
        let exists = true;
        while (exists) {
            orderNumber = generateOrderNumber();
            const existing = await Order.findOne({ orderNumber }).session(session);
            exists = !!existing;
        }

        const items = [];
        let totalAmount = 0;

        for (const item of orderData.items) {
            const variant = await ProductVariant.findOne({
                _id: item.variantId,
                tenantId,
            }).session(session);

            if (!variant) {
                throw new Error(`Variant ${item.variantId} not found`);
            }

            if (variant.stock < item.quantity) {
                throw new Error(`Insufficient stock for variant ${variant.sku}`);
            }

            items.push({
                variantId: item.variantId,
                quantity: item.quantity,
                price: variant.price,
            });

            totalAmount += variant.price * item.quantity;
        }

        const order = await Order.create(
            [
                {
                    orderNumber,
                    items,
                    totalAmount,
                    customerName: orderData.customerName,
                    customerEmail: orderData.customerEmail,
                    tenantId,
                    status: 'Pending',
                },
            ],
            { session }
        );

        for (const item of items) {
            await stockService.adjustStock(
                item.variantId,
                item.quantity,
                'sale',
                tenantId,
                order[0]._id,
                'Order',
                `Order ${orderNumber}`
            );
        }

        await session.commitTransaction();
        return order[0];
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
};

exports.getOrders = async (tenantId, filters = {}) => {
    const query = { tenantId, ...filters };
    const orders = await Order.find(query)
        .populate('items.variantId', 'sku attributes')
        .sort({ createdAt: -1 });
    return orders;
};

exports.getOrderById = async (orderId, tenantId) => {
    const order = await Order.findOne({ _id: orderId, tenantId })
        .populate('items.variantId', 'sku attributes');
    if (!order) {
        throw new Error('Order not found');
    }
    return order;
};

exports.cancelOrder = async (orderId, tenantId) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const order = await Order.findOne({ _id: orderId, tenantId }).session(session);
        if (!order) {
            throw new Error('Order not found');
        }

        if (order.status === 'Cancelled') {
            throw new Error('Order already cancelled');
        }

        if (order.status === 'Fulfilled') {
            throw new Error('Cannot cancel fulfilled order');
        }

        order.status = 'Cancelled';
        await order.save({ session });

        for (const item of order.items) {
            await stockService.adjustStock(
                item.variantId,
                item.quantity,
                'cancellation',
                tenantId,
                order._id,
                'Order',
                `Cancellation of order ${order.orderNumber}`
            );
        }

        await session.commitTransaction();
        return order;
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
};

exports.fulfillOrder = async (orderId, tenantId, fulfillmentData = null) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const order = await Order.findOne({ _id: orderId, tenantId }).session(session);
        if (!order) {
            throw new Error('Order not found');
        }

        if (order.status === 'Cancelled') {
            throw new Error('Cannot fulfill cancelled order');
        }

        if (order.status === 'Fulfilled') {
            throw new Error('Order already fully fulfilled');
        }

        if (fulfillmentData && fulfillmentData.items) {
            let allFulfilled = true;
            let anyFulfilled = false;

            for (const fulfillmentItem of fulfillmentData.items) {
                const orderItem = order.items.id(fulfillmentItem.itemId);
                if (!orderItem) {
                    throw new Error(`Item ${fulfillmentItem.itemId} not found in order`);
                }

                const fulfilledQty = fulfillmentItem.fulfilledQuantity || orderItem.quantity;
                const remainingQty = orderItem.quantity - (orderItem.fulfilledQuantity || 0);

                if (fulfilledQty > remainingQty) {
                    throw new Error(`Fulfilled quantity exceeds remaining quantity for item ${orderItem._id}`);
                }

                if (fulfilledQty < 0) {
                    throw new Error('Fulfilled quantity cannot be negative');
                }

                orderItem.fulfilledQuantity = (orderItem.fulfilledQuantity || 0) + fulfilledQty;

                if (orderItem.fulfilledQuantity < orderItem.quantity) {
                    allFulfilled = false;
                }
                if (orderItem.fulfilledQuantity > 0) {
                    anyFulfilled = true;
                }
            }

            if (allFulfilled) {
                order.status = 'Fulfilled';
            } else if (anyFulfilled) {
                order.status = 'Partially Fulfilled';
            }

            await order.save({ session });
            await session.commitTransaction();
            return order;
        } else {
            order.status = 'Fulfilled';
            order.items.forEach((item) => {
                item.fulfilledQuantity = item.quantity;
            });
            await order.save({ session });
            await session.commitTransaction();
            return order;
        }
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
};
