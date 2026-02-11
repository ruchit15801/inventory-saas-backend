const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validate');
const { protect, authorize } = require('../middlewares/auth');
const purchaseOrderController = require('../controllers/purchaseOrderController');

const router = express.Router();

router.use(protect);

router.post(
    '/',
    authorize('Owner', 'Manager'),
    [
        body('supplierId').notEmpty().withMessage('Supplier ID is required'),
        body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
        body('items.*.variantId').notEmpty().withMessage('Variant ID is required for each item'),
        body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
        body('items.*.expectedPrice').isFloat({ min: 0 }).withMessage('Expected price must be a non-negative number'),
        validate,
    ],
    purchaseOrderController.createPurchaseOrder
);

router.get('/', purchaseOrderController.getPurchaseOrders);

router.patch(
    '/:id/receive',
    authorize('Owner', 'Manager'),
    [
        body('receivedItems').isArray({ min: 1 }).withMessage('At least one received item is required'),
        body('receivedItems.*.itemId').notEmpty().withMessage('Item ID is required'),
        validate,
    ],
    purchaseOrderController.receivePurchaseOrder
);

module.exports = router;
