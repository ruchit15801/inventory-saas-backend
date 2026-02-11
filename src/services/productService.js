const Product = require('../models/Product');
const ProductVariant = require('../models/ProductVariant');

exports.createProduct = async (productData, tenantId) => {
  const product = await Product.create({
    ...productData,
    tenantId,
  });
  return product;
};

exports.getProducts = async (tenantId, filters = {}) => {
  const query = { tenantId, ...filters };
  const products = await Product.find(query).sort({ createdAt: -1 });
  return products;
};

exports.getProductById = async (productId, tenantId) => {
  const product = await Product.findOne({ _id: productId, tenantId });
  if (!product) {
    throw new Error('Product not found');
  }
  return product;
};

exports.updateProduct = async (productId, updateData, tenantId) => {
  const product = await Product.findOneAndUpdate(
    { _id: productId, tenantId },
    updateData,
    { new: true, runValidators: true }
  );
  if (!product) {
    throw new Error('Product not found');
  }
  return product;
};
