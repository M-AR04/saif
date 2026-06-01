const jwt = require('jsonwebtoken');

// Middleware to verify JWT token and protect routes
const verifyToken = (req, res, next) => {
    // Get token from the Authorization header (e.g., "Bearer <token>")
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(403).json({ message: 'No token provided. Access Denied.' });
    }

    try {
        // Verify the token using our secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_graduation_project_key');
        // Attach user info to the request object so the next function can use it
        req.user = decoded;
        next(); // Move to the next middleware or controller
    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired token.' });
    }
};

// Middleware to check if user has a specific role
// roleIds: 1 = Employee, 2 = Manager, 3 = HR
const checkRole = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role_id)) {
            return res.status(403).json({ message: 'You do not have permission to perform this action.' });
        }
        next();
    };
};

module.exports = { verifyToken, checkRole };
