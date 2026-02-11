const variantService = require('../services/variantService');

exports.createVariant = async (req, res, next) => {
  try {
    const variant = await variantService.createVariant(req.body, req.tenantId);
    res.status(201).json({
      success: true,
      data: variant,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getVariants = async (req, res, next) => {
  try {
    const variants = await variantService.getVariants(req.tenantId, req.query);
    res.status(200).json({
      success: true,
      data: variants,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateVariant = async (req, res, next) => {
  try {
    const variant = await variantService.updateVariant(
      req.params.id,
      req.body,
      req.tenantId
    );
    res.status(200).json({
      success: true,
      data: variant,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
