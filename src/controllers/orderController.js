const orderService = require('../services/orderService');

exports.createOrder = async (req, res, next) => {
  try {
    const order = await orderService.createOrder(req.body, req.tenantId);
    res.status(201).json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getOrders(req.tenantId, req.query);
    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await orderService.cancelOrder(req.params.id, req.tenantId);
    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

exports.fulfillOrder = async (req, res, next) => {
  try {
    const fulfillmentData = req.body.fulfillmentData || null;
    const order = await orderService.fulfillOrder(req.params.id, req.tenantId, fulfillmentData);
    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
