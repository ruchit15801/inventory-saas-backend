const Supplier = require('../models/Supplier');

exports.createSupplier = async (supplierData, tenantId) => {
  const supplier = await Supplier.create({
    ...supplierData,
    tenantId,
  });
  return supplier;
};

exports.getSuppliers = async (tenantId, filters = {}) => {
  const query = { tenantId, ...filters };
  const suppliers = await Supplier.find(query).sort({ createdAt: -1 });
  return suppliers;
};

exports.getSupplierById = async (supplierId, tenantId) => {
  const supplier = await Supplier.findOne({ _id: supplierId, tenantId });
  if (!supplier) {
    throw new Error('Supplier not found');
  }
  return supplier;
};

exports.updateSupplier = async (supplierId, updateData, tenantId) => {
  const supplier = await Supplier.findOneAndUpdate(
    { _id: supplierId, tenantId },
    updateData,
    { new: true, runValidators: true }
  );
  if (!supplier) {
    throw new Error('Supplier not found');
  }
  return supplier;
};
