const ProductVariant = require('../models/ProductVariant');
const Product = require('../models/Product');

exports.createVariant = async (variantData, tenantId) => {
  // Verify product belongs to tenant
  const product = await Product.findOne({
    _id: variantData.productId,
    tenantId,
  });
  if (!product) {
    throw new Error('Product not found');
  }

  const variant = await ProductVariant.create({
    ...variantData,
    tenantId,
  });
  return variant;
};

exports.getVariants = async (tenantId, filters = {}) => {
  const query = { tenantId, ...filters };
  const variants = await ProductVariant.find(query)
    .populate('productId', 'name description category')
    .sort({ createdAt: -1 });
  return variants;
};

exports.getVariantById = async (variantId, tenantId) => {
  const variant = await ProductVariant.findOne({
    _id: variantId,
    tenantId,
  }).populate('productId', 'name description category');
  if (!variant) {
    throw new Error('Variant not found');
  }
  return variant;
};

exports.updateVariant = async (variantId, updateData, tenantId) => {
  const variant = await ProductVariant.findOneAndUpdate(
    { _id: variantId, tenantId },
    updateData,
    { new: true, runValidators: true }
  ).populate('productId', 'name description category');
  if (!variant) {
    throw new Error('Variant not found');
  }
  return variant;
};
