const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validate');
const { protect } = require('../middlewares/auth');
const orderController = require('../controllers/orderController');

const router = express.Router();

router.use(protect);

router.post(
    '/',
    [
        body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
        body('items.*.variantId').notEmpty().withMessage('Variant ID is required for each item'),
        body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
        validate,
    ],
    orderController.createOrder
);

router.get('/', orderController.getOrders);

router.patch('/:id/cancel', orderController.cancelOrder);
router.patch(
    '/:id/fulfill',
    [
        body('fulfillmentData.items').optional().isArray().withMessage('Items must be an array'),
        body('fulfillmentData.items.*.itemId').optional().notEmpty().withMessage('Item ID is required'),
        body('fulfillmentData.items.*.fulfilledQuantity').optional().isInt({ min: 0 }).withMessage('Fulfilled quantity must be a non-negative integer'),
        validate,
    ],
    orderController.fulfillOrder
);

module.exports = router;
