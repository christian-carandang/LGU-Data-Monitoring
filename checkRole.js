// Ito ay isang gwardiya na titiyak na tanging HR_ADMIN lamang ang makakapasok sa ruta
const checkRole = (roleArray) => {
    return (req, res, next) => {
        // Ang req.user ay nagmula sa ating verifyToken.js
        if (!req.user || !roleArray.includes(req.user.role)) {
            return res.status(403).json({ 
                message: 'Akses Denied. Tanging HR Admin lamang ang pwedeng gumawa nito.' 
            });
        }
        next();
    };
};

module.exports = checkRole;