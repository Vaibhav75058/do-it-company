const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Admin = require('../models/Admin');

// Verify token and load entity
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Decode token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.role = decoded.role;
      req.userId = decoded.id;

      // Find entity based on role
      if (decoded.role === 'user') {
        const user = await User.findById(decoded.id);
        if (!user) {
          return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
        }
        if (user.isBlocked) {
          return res.status(403).json({ success: false, message: 'This user account has been blocked' });
        }
        req.user = user;
      } else if (decoded.role === 'vendor') {
        const vendor = await Vendor.findById(decoded.id);
        if (!vendor) {
          return res.status(401).json({ success: false, message: 'Not authorized, partner not found' });
        }
        if (vendor.isBlocked) {
          return res.status(403).json({ success: false, message: 'This partner account has been blocked' });
        }
        req.vendor = vendor;
      } else if (decoded.role === 'admin') {
        const admin = await Admin.findById(decoded.id);
        if (!admin) {
          return res.status(401).json({ success: false, message: 'Not authorized, admin not found' });
        }
        req.admin = admin;
      } else {
        return res.status(401).json({ success: false, message: 'Not authorized, invalid role' });
      }

      next();
    } catch (error) {
      console.error('JWT verification error:', error.message);
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

// Check user role
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.role)) {
      return res.status(403).json({
        success: false,
        message: `Role (${req.role}) is not authorized to access this resource`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
