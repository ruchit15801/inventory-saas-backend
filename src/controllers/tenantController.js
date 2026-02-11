const tenantService = require('../services/tenantService');

exports.getMyTenant = async (req, res, next) => {
  try {
    const tenant = await tenantService.getTenantById(req.tenantId);
    res.status(200).json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

exports.createTenant = async (req, res, next) => {
  try {
    const tenant = await tenantService.createTenant(req.body);
    res.status(201).json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
