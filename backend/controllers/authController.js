const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

// Only these fields are ever sent back. The password hash never leaves the server.
function publicProfile(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    role: customer.role,
  };
}

// POST /api/v1/auth/register
async function register(req, res) {
  const { name, email, password, phone } = req.body || {};

  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }

  const hashed = await bcrypt.hash(password, 10);

  // role is not taken from req.body, so nobody can register themselves as an agent
  const customer = await Customer.create({ name, email, phone, password: hashed, role: 'customer' });

  res.status(201).json({ success: true, customer: publicProfile(customer) });
}

// POST /api/v1/auth/login
async function login(req, res) {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
  const isMatch = customer && (await bcrypt.compare(password, customer.password));

  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });

  res.status(200).json({ success: true, token, customer: publicProfile(customer) });
}

module.exports = { register, login };
