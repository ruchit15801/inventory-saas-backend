const express = require('express');
const { protect } = require('../middlewares/auth');
const dashboardController = require('../controllers/dashboardController');

const router = express.Router();

router.use(protect);

router.get('/summary', dashboardController.getSummary);

module.exports = router;
