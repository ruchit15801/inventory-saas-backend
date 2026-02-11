const mongoose = require('mongoose');

const productVariantSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    sku: {
      type: String,
      required: [true, 'Please provide a SKU'],
      trim: true,
    },
    attributes: {
      type: Map,
      of: String,
      required: true,
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    minimumStock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Unique SKU per tenant
productVariantSchema.index({ tenantId: 1, sku: 1 }, { unique: true });

// Index for tenant-based queries
productVariantSchema.index({ tenantId: 1, productId: 1 });

module.exports = mongoose.model('ProductVariant', productVariantSchema);
