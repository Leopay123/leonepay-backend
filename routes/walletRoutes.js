const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const {
    getBalance,
    deposit,
    depositCallback,
    withdraw,
    withdrawCallback,
    transactionHistory
} = require('../controllers/walletController');

router.get('/balance', auth, getBalance);
router.post('/deposit', auth, deposit);
router.post('/deposit/callback', depositCallback); // Flutterwave webhook
router.post('/withdraw', auth, withdraw);
router.post('/withdraw/callback', withdrawCallback); // Flutterwave webhook
router.get('/transactions', auth, transactionHistory);

module.exports = router;
