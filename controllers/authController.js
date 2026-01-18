const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  try {
    const { name,email,password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email exists' });

    const hashed = await bcrypt.hash(password,10);
    const user = await User.create({ name,email,password:hashed });
    res.status(201).json({ message:'User registered', userId:user._id });
  } catch(err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email,password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error:'User not found' });

    const match = await bcrypt.compare(password,user.password);
    if (!match) return res.status(400).json({ error:'Invalid password' });

    const token = jwt.sign({ userId:user._id }, process.env.JWT_SECRET,{ expiresIn:'1h' });
    res.json({ token,userId:user._id,balance:user.balance });
  } catch(err) {
    res.status(500).json({ error: err.message });
  }
};
