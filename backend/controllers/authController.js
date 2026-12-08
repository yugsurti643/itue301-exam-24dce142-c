const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

function signToken(customer) {
  return jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
    }
    const existing = await Customer.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ success: false, message: 'Email is already registered.' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const customer = await Customer.create({ name, email, password: hashedPassword, phone, role: 'customer' });
    const token = signToken(customer);
    res.status(201).json({
      success: true,
      token,
      customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role }
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password are required.' });
    const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
    if (!customer) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    const valid = await bcrypt.compare(password, customer.password);
    if (!valid) return res.status(401).json({ success: false, message: 'Invalid email or password.' });

    const token = signToken(customer);
    res.status(200).json({
      success: true,
      token,
      customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role }
    });
  } catch (error) {
    next(error);
  }
};
