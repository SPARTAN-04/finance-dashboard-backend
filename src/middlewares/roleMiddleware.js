/**
 * Role-Based Access Control (RBAC) Middleware
 * Returns an express middleware function that checks if the currently
 * authenticated user has a role that is included in the allowed roles array.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    // Ensure the protect middleware has already run and attached the user
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    // Check if the user's role is within the allowed roles array
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role (${req.user.role}) is not allowed to access this resource`,
      });
    }
    
    // User is authorized
    next();
  };
};

module.exports = { authorize };
