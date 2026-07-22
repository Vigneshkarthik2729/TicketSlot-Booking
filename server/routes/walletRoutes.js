const express = require('express');
const walletController = require('../controllers/walletController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { addMoneyRules } = require('../validations');

const router = express.Router();

router.use(authenticate);

router.post('/add', addMoneyRules, validate, walletController.addMoney);
router.get('/', walletController.getWallet);
router.get('/history', walletController.getHistory);

module.exports = router;
