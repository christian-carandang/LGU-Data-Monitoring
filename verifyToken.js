const jwt = require('jsonwebtoken');

// Ito ang ating security guard. Tinitingnan nito kung ang user ay naka-login 
// bago sila payagang mag-send o mag-view ng files.
const verifyToken = (req, res, next) => {
    // Kukunin ang token mula sa request headers
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer <token>"

    if (!token) {
        return res.status(403).json({ message: 'Akses Denied. Kailangan mong mag-login.' });
    }

    try {
        // I-verify kung tama at hindi pa expired ang token
        const decoded = jwt.verify(token, 'SECRET_KEY_NG_MUNISIPYO');
        req.user = decoded; // Ilalagay natin ang info ng user (id, role, office_id) sa request
        next(); // Papasukin na sa susunod na proseso
    } catch (error) {
        return res.status(401).json({ message: 'Invalid o Expired na ang token. Mag-login muli.' });
    }
};

module.exports = verifyToken;