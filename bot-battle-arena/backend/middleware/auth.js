const { verifyToken } = require('./auth');

// Authentication middleware
const authenticate = (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: 'Access denied. No token provided.' 
      });
    }

    const token = authHeader.split(' ')[1]; // Extract token from "Bearer <token>"
    
    // Verify token
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ 
      error: error.message || 'Invalid or expired token' 
    });
  }
};

// Optional authentication middleware (doesn't fail if no token provided)
const authenticateOptional = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = verifyToken(token);
      req.user = decoded;
    }
    // Continue even if no token or invalid token
    next();
  } catch (error) {
    // If token is invalid, continue without user authentication
    req.user = null;
    next();
  }
};

// Middleware to check if user is authenticated and is admin
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Access denied. Authentication required.' });
  }
  
  // In a full implementation, you would check user roles
  // For now, we'll assume any authenticated user can be an admin
  // In production, you'd check req.user.role === 'admin'
  next();
};

module.exports = {
  authenticate,
  authenticateOptional,
  requireAdmin
};