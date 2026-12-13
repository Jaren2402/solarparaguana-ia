export const validateRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'No autorizado', code: 'FORBIDDEN' });
  }
  next();
};
