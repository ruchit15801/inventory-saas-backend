const supplierService = require('../services/supplierService');

exports.createSupplier = async (req, res, next) => {
  try {
    const supplier = await supplierService.createSupplier(
      req.body,
      req.tenantId
    );
    res.status(201).json({
      success: true,
      data: supplier,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getSuppliers = async (req, res, next) => {
  try {
    const suppliers = await supplierService.getSuppliers(
      req.tenantId,
      req.query
    );
    res.status(200).json({
      success: true,
      data: suppliers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
