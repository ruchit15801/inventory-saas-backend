const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validate');
const { protect, authorize } = require('../middlewares/auth');
const variantController = require('../controllers/variantController');

const router = express.Router();

router.use(protect);

router.post(
    '/',
    authorize('Owner', 'Manager'),
    [
        body('productId').notEmpty().withMessage('Product ID is required'),
        body('sku').trim().notEmpty().withMessage('SKU is required'),
        body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
        body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
        body('minimumStock').isInt({ min: 0 }).withMessage('Minimum stock must be a non-negative integer'),
        validate,
    ],
    variantController.createVariant
);

router.get('/', variantController.getVariants);

router.patch(
    '/:id',
    authorize('Owner', 'Manager'),
    variantController.updateVariant
);

module.exports = router;
