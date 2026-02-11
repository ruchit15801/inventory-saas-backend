const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validate');
const { protect, authorize } = require('../middlewares/auth');
const supplierController = require('../controllers/supplierController');

const router = express.Router();

router.use(protect);

router.post(
    '/',
    authorize('Owner', 'Manager'),
    [
        body('name').trim().notEmpty().withMessage('Supplier name is required'),
        validate,
    ],
    supplierController.createSupplier
);

router.get('/', supplierController.getSuppliers);

module.exports = router;
