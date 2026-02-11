const mongoose = require('mongoose');
const ProductVariant = require('../models/ProductVariant');
const StockMovement = require('../models/StockMovement');

// Atomic stock adjustment with transaction
exports.adjustStock = async (variantId, quantity, type, tenantId, referenceId = null, referenceType = null, notes = '') => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const variant = await ProductVariant.findOne({ _id: variantId, tenantId }).session(session);
        if (!variant) {
            throw new Error('Variant not found');
        }

        const beforeStock = variant.stock;
        let afterStock;

        if (type === 'adjustment') {
            afterStock = quantity;
        } else if (type === 'purchase' || type === 'return') {
            afterStock = beforeStock + quantity;
        } else if (type === 'sale' || type === 'cancellation') {
            afterStock = beforeStock - quantity;
            if (afterStock < 0) {
                throw new Error('Insufficient stock');
            }
        } else {
            throw new Error('Invalid movement type');
        }

        await ProductVariant.updateOne(
            { _id: variantId, tenantId },
            { $set: { stock: afterStock } },
            { session }
        );

        const movement = await StockMovement.create(
            [
                {
                    variantId,
                    type,
                    quantity: type === 'adjustment' ? afterStock - beforeStock : quantity,
                    beforeStock,
                    afterStock,
                    referenceId,
                    referenceType,
                    notes,
                    tenantId,
                },
            ],
            { session }
        );

        await session.commitTransaction();

        // Emit real-time stock update via Socket.io
        if (global.io) {
            const updatedVariant = await ProductVariant.findById(variantId)
                .populate('productId', 'name')
                .select('sku stock price minimumStock productId');

            global.io.to(`tenant:${tenantId}`).emit('stock-updated', {
                variantId: variantId.toString(),
                variant: updatedVariant,
                movement: {
                    type,
                    quantity: type === 'adjustment' ? afterStock - beforeStock : quantity,
                    beforeStock,
                    afterStock,
                },
            });
        }

        return movement[0];
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
};

exports.getStockMovements = async (tenantId, filters = {}) => {
    const query = { tenantId, ...filters };
    const movements = await StockMovement.find(query)
        .populate('variantId', 'sku attributes')
        .populate('productId', 'name')
        .sort({ createdAt: -1 })
        .limit(100);
    return movements;
};
