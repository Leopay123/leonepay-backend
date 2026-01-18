// models/Transaction.js
const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // sender
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // recipient for transfer
  type: { type: String, enum: ['deposit', 'withdraw', 'transfer'], required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending','success','failed'], default: 'pending' },
  flw_reference: { type: String },
  tx_id: { type: String },
  verified: { type: Boolean, default: false },
  currency: { type: String, default: 'USD' },
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
