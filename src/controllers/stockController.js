const stockService = require('../services/stockService');

exports.adjustStock = async (req, res, next) => {
  try {
    const { variantId, quantity, type, notes, referenceId, referenceType } =
      req.body;

    const movement = await stockService.adjustStock(
      variantId,
      quantity,
      type,
      req.tenantId,
      referenceId,
      referenceType,
      notes
    );

    res.status(201).json({
      success: true,
      data: movement,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getStockMovements = async (req, res, next) => {
  try {
    const movements = await stockService.getStockMovements(
      req.tenantId,
      req.query
    );
    res.status(200).json({
      success: true,
      data: movements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
