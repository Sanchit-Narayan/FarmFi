/*
|--------------------------------------------------------------------------
| SHARED AUTH MIDDLEWARE
|--------------------------------------------------------------------------
| requireAuth  - any logged-in user
| requireRole  - logged-in user with one of the given roles
| requireAdmin - shorthand for requireRole("Admin")
*/

export const requireAuth = (req, res, next) => {
  if (!req.session?.user) {
    return res.status(401).json({
      success: false,
      message: "Please login first"
    });
  }
  next();
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.session?.user) {
    return res.status(401).json({
      success: false,
      message: "Please login first"
    });
  }
  if (!roles.includes(req.session.user.role)) {
    return res.status(403).json({
      success: false,
      message: `${roles.join(" or ")} access required`
    });
  }
  next();
};

export const requireAdmin = requireRole("Admin");
