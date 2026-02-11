const mongoose = require('mongoose');

const stockMovementSchema = new mongoose.Schema(
  {
    variantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProductVariant',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['purchase', 'sale', 'return', 'adjustment', 'cancellation'],
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    beforeStock: {
      type: Number,
      required: true,
    },
    afterStock: {
      type: Number,
      required: true,
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
    },
    referenceType: {
      type: String,
      enum: ['Order', 'PurchaseOrder', 'Adjustment'],
      required: false,
    },
    notes: {
      type: String,
      trim: true,
    },
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for tenant-based queries and time-based analytics
stockMovementSchema.index({ tenantId: 1, createdAt: -1 });
stockMovementSchema.index({ tenantId: 1, variantId: 1, createdAt: -1 });

module.exports = mongoose.model('StockMovement', stockMovementSchema);
