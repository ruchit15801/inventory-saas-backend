const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validate');
const { protect, authorize } = require('../middlewares/auth');
const productController = require('../controllers/productController');

const router = express.Router();

router.use(protect);

router.post(
    '/',
    authorize('Owner', 'Manager'),
    [
        body('name').trim().notEmpty().withMessage('Product name is required'),
        validate,
    ],
    productController.createProduct
);

router.get('/', productController.getProducts);

router.patch(
    '/:id',
    authorize('Owner', 'Manager'),
    productController.updateProduct
);

module.exports = router;
