const dashboardService = require('../services/dashboardService');

exports.getSummary = async (req, res, next) => {
  try {
    const summary = await dashboardService.getDashboardSummary(req.tenantId);
    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
