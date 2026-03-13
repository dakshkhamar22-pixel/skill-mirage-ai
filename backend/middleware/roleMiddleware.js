/**
 * roleMiddleware — factory that returns middleware enforcing a specific role.
 * Usage: roleMiddleware('teacher') or roleMiddleware('student')
 */
const roleMiddleware = (requiredRole) => (req, res, next) => {
  if (!req.user || req.user.role !== requiredRole) {
    return res.status(403).json({ message: 'Access denied: insufficient role' });
  }
  next();
};

module.exports = roleMiddleware;
