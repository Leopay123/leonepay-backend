const User = require('../models/User');
const Transaction = require('../models/Transaction');
const axios = require('axios');

// Get balance
exports.getBalance = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    res.json({ balance: user.balance });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Deposit
exports.deposit = async (req, res) => {
  try {
    const { amount } = req.body;
    if (amount <= 0) return res.status(400).json({ error: 'Invalid amount' });

    const user = await User.findById(req.user.userId);
    const payload = {
      tx_ref: `LP-${Date.now()}`,
      amount,
      currency: "USD",
      redirect_url: "http://localhost:3000/api/wallet/deposit/callback",
      customer: { email: user.email, name: user.name },
      payment_options: "card,ussd,account"
    };

    const response = await axios.post('https://api.flutterwave.com/v3/payments', payload, {
      headers: { Authorization: `Bearer ${process.env.FLW_SECRET_KEY}`, 'Content-Type': 'application/json' }
    });

    await Transaction.create({
      user: user._id,
      type: 'deposit',
      amount,
      status: 'pending',
      flw_reference: response.data.data.id
    });

    res.json({ link: response.data.data.link, reference: response.data.data.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Deposit callback (webhook)
exports.depositCallback = async (req, res) => {
  try {
    const tx = req.body?.data;
    if (!tx) return res.status(400).send('No data');

    const transaction = await Transaction.findOne({ flw_reference: tx.id });
    if (!transaction) return res.status(404).send('Transaction not found');

    const user = await User.findById(transaction.user);
    if (!user) return res.status(404).send('User not found');

    if (tx.status === 'successful' && transaction.status === 'pending') {
      transaction.status = 'success';
      await transaction.save();

      user.balance += tx.amount;
      await user.save();
    } else if (tx.status === 'failed') {
      transaction.status = 'failed';
      await transaction.save();
    }

    res.send('Webhook handled');
  } catch (err) {
    res.status(500).send('Error');
  }
};

// Withdraw
exports.withdraw = async (req, res) => {
  try {
    const { amount, bankCode, accountNumber, currency } = req.body;
    const user = await User.findById(req.user.userId);

    if (amount <= 0) return res.status(400).json({ error: 'Invalid amount' });
    if (amount > user.balance) return res.status(400).json({ error: 'Insufficient balance' });

    user.balance -= amount;
    await user.save();

    const transaction = await Transaction.create({
      user: user._id,
      type: 'withdraw',
      amount,
      status: 'pending'
    });

    const payload = {
      account_bank: bankCode,
      account_number: accountNumber,
      amount,
      narration: `LeonePay withdrawal for ${user.name}`,
      currency: currency || 'USD',
      reference: `LP-WD-${Date.now()}`,
      callback_url: "http://localhost:3000/api/wallet/withdraw/callback"
    };

    const response = await axios.post('https://api.flutterwave.com/v3/transfers', payload, {
      headers: { Authorization: `Bearer ${process.env.FLW_SECRET_KEY}` }
    });

    transaction.flw_reference = response.data.data.id;
    await transaction.save();

    res.json({ message: 'Withdrawal initiated', transactionId: transaction._id, flw_reference: response.data.data.id });
  } catch (err) {
    const user = await User.findById(req.user.userId);
    if (user) {
      user.balance += req.body.amount;
      await user.save();
    }
    res.status(500).json({ error: err.message });
  }
};

// Withdraw callback
exports.withdrawCallback = async (req, res) => {
  try {
    const tx = req.body?.data;
    if (!tx) return res.status(400).send('No data');

    const transaction = await Transaction.findOne({ flw_reference: tx.id });
    if (!transaction) return res.status(404).send('Transaction not found');

    const user = await User.findById(transaction.user);
    if (!user) return res.status(404).send('User not found');

    if (tx.status === 'successful') {
      transaction.status = 'success';
    } else {
      transaction.status = 'failed';
      user.balance += transaction.amount;
      await user.save();
    }
    await transaction.save();
    res.send('Withdraw webhook handled');
  } catch (err) {
    res.status(500).send('Error');
  }
};

// Transaction history
exports.transactionHistory = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.userId }).sort({ createdAt: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
