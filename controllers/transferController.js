// controllers/transferController.js
const User = require('../models/User');
const Transaction = require('../models/Transaction');

exports.transfer = async (req, res) => {
  try {
    const { recipientEmail, amount } = req.body;
    const sender = await User.findById(req.user.userId);
    if (!sender) return res.status(404).json({ error: 'Sender not found' });

    const recipient = await User.findOne({ email: recipientEmail });
    if (!recipient) return res.status(404).json({ error: 'Recipient not found' });

    if (amount <= 0) return res.status(400).json({ error: 'Invalid amount' });
    if (amount > sender.balance) return res.status(400).json({ error: 'Insufficient balance' });

    // Deduct from sender
    sender.balance -= amount;
    await sender.save();

    // Credit recipient
    recipient.balance += amount;
    await recipient.save();

    // Log transaction
    const transaction = await Transaction.create({
      user: sender._id,
      recipient: recipient._id,
      type: 'transfer',
      amount,
      status: 'success'
    });

    res.json({
      message: 'Transfer successful',
      transactionId: transaction._id,
      senderBalance: sender.balance,
      recipientBalance: recipient.balance
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

