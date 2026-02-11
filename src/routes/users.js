const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validate');
const { protect, authorize } = require('../middlewares/auth');
const userController = require('../controllers/userController');

const router = express.Router();

router.use(protect);

router.post(
    '/',
    authorize('Owner', 'Manager'),
    [
        body('name').trim().notEmpty().withMessage('Name is required'),
        body('email').isEmail().withMessage('Please provide a valid email'),
        body('password')
            .optional()
            .isLength({ min: 6 })
            .withMessage('Password must be at least 6 characters'),
        validate,
    ],
    userController.createUser
);

router.get('/', authorize('Owner', 'Manager'), userController.getUsers);

router.patch(
    '/:id',
    authorize('Owner', 'Manager'),
    userController.updateUser
);

module.exports = router;
