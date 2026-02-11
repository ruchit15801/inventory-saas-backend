const express = require('express');
const { protect } = require('../middlewares/auth');
const tenantController = require('../controllers/tenantController');

const router = express.Router();

router.post('/', tenantController.createTenant);
router.get('/me', protect, tenantController.getMyTenant);

module.exports = router;
