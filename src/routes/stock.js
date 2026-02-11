const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validate');
const { protect, authorize } = require('../middlewares/auth');
const stockController = require('../controllers/stockController');

const router = express.Router();

router.use(protect);

router.post(
    '/adjust',
    authorize('Owner', 'Manager'),
    [
        body('variantId').notEmpty().withMessage('Variant ID is required'),
        body('quantity').isInt().withMessage('Quantity must be an integer'),
        body('type')
            .isIn(['purchase', 'sale', 'return', 'adjustment', 'cancellation'])
            .withMessage('Invalid movement type'),
        validate,
    ],
    stockController.adjustStock
);

router.get('/movements', stockController.getStockMovements);

module.exports = router;
