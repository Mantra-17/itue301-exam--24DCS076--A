const jwt = require('jsonwebtoken');

// Checks the "Authorization: Bearer <token>" header and puts { id, role } on req.user
function authGuard(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'Login required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Session expired, please login again' : 'Invalid token';
    return res.status(401).json({ success: false, message });
  }
}

module.exports = authGuard;
