const Tenant = require('../models/Tenant');

exports.createTenant = async (tenantData) => {
  const tenant = await Tenant.create(tenantData);
  return tenant;
};

exports.getTenantById = async (tenantId) => {
  const tenant = await Tenant.findById(tenantId);
  if (!tenant) {
    throw new Error('Tenant not found');
  }
  return tenant;
};
