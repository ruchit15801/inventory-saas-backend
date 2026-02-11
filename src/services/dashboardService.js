const mongoose = require('mongoose');
const ProductVariant = require('../models/ProductVariant');
const Order = require('../models/Order');
const StockMovement = require('../models/StockMovement');
const PurchaseOrder = require('../models/PurchaseOrder');

exports.getDashboardSummary = async (tenantId) => {
    const variants = await ProductVariant.find({ tenantId, isActive: true });
    const inventoryValue = variants.reduce(
        (sum, variant) => sum + variant.stock * variant.price,
        0
    );

    const lowStockItems = [];
    for (const variant of variants) {
        const pendingPOs = await PurchaseOrder.find({
            tenantId,
            status: { $in: ['Draft', 'Sent', 'Confirmed'] },
            'items.variantId': variant._id,
        });

        let pendingPOQty = 0;
        for (const po of pendingPOs) {
            for (const item of po.items) {
                if (item.variantId.toString() === variant._id.toString()) {
                    pendingPOQty += item.quantity - item.receivedQuantity;
                }
            }
        }

        if (variant.stock + pendingPOQty < variant.minimumStock) {
            lowStockItems.push({
                variantId: variant._id,
                sku: variant.sku,
                productId: variant.productId,
                currentStock: variant.stock,
                pendingPOQty,
                minimumStock: variant.minimumStock,
                shortfall: variant.minimumStock - (variant.stock + pendingPOQty),
            });
        }
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const topSelling = await Order.aggregate([
        {
            $match: {
                tenantId: new mongoose.Types.ObjectId(tenantId),
                status: { $in: ['Fulfilled', 'Pending'] },
                createdAt: { $gte: thirtyDaysAgo },
            },
        },
        { $unwind: '$items' },
        {
            $group: {
                _id: '$items.variantId',
                totalQuantity: { $sum: '$items.quantity' },
                totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
            },
        },
        { $sort: { totalQuantity: -1 } },
        { $limit: 5 },
    ]);

    const topSellingWithDetails = await Promise.all(
        topSelling.map(async (item) => {
            const variant = await ProductVariant.findById(item._id)
                .populate('productId', 'name');
            return {
                variantId: item._id,
                variant: variant,
                totalQuantity: item.totalQuantity,
                totalRevenue: item.totalRevenue,
            };
        })
    );

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const stockMovements = await StockMovement.aggregate([
        {
            $match: {
                tenantId: new mongoose.Types.ObjectId(tenantId),
                createdAt: { $gte: sevenDaysAgo },
            },
        },
        {
            $group: {
                _id: {
                    date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                    type: '$type',
                },
                count: { $sum: 1 },
                totalQuantity: { $sum: '$quantity' },
            },
        },
        { $sort: { '_id.date': 1 } },
    ]);

    const chartData = {};
    stockMovements.forEach((movement) => {
        const date = movement._id.date;
        if (!chartData[date]) {
            chartData[date] = {
                date,
                purchase: 0,
                sale: 0,
                return: 0,
                adjustment: 0,
                cancellation: 0,
            };
        }
        chartData[date][movement._id.type] = movement.totalQuantity;
    });

    const chartDataArray = Object.values(chartData).sort((a, b) =>
        a.date.localeCompare(b.date)
    );

    return {
        inventoryValue,
        lowStockItems: lowStockItems.slice(0, 10),
        topSellingProducts: topSellingWithDetails,
        stockMovementChart: chartDataArray,
    };
};
