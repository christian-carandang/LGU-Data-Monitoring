const dbPool = require('../config/database');
const bcrypt = require('bcrypt'); // Para sa encrypted passwords
const jwt = require('jsonwebtoken'); // Para sa secure login sessions

const loginUser = async (req, res) => {
    const { username, password } = req.body;

    try {
        // 1. Hanapin ang user at i-join ang offices table para makuha ang theme color
        const [users] = await dbPool.execute(`
            SELECT u.*, o.office_name, o.theme_color 
            FROM users u
            LEFT JOIN offices o ON u.office_id = o.id
            WHERE u.username = ? AND u.is_active = 1
        `, [username]);

        if (users.length === 0) {
            return res.status(401).json({ message: "Mali ang username o password." });
        }

        const user = users[0];

        // 2. I-verify ang password (Dapat ay naka-hash sa production)
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Mali ang username o password." });
        }

        // 3. Gumawa ng Security Token
        const token = jwt.sign(
            { id: user.id, role: user.role, office_id: user.office_id },
            'SECRET_KEY_NG_MUNISIPYO', 
            { expiresIn: '8h' } // Magla-logout ng kusa after 8 hours of shift
        );

        // 4. Ipadala ang data pabalik sa Frontend (Ito ang magdidikta ng magiging itsura ng portal)
        res.status(200).json({
            message: "Matagumpay na nakapag-login.",
            token: token,
            portal_data: {
                role: user.role, // "HR_ADMIN" o "EMPLOYEE"
                office_name: user.office_name || "HR Department",
                theme_color: user.theme_color // Gagamitin ito ng Frontend para kulayan ang dashboard
            }
        });

    } catch (error) {
        console.error("Login Error: ", error);
        res.status(500).json({ message: "May problema sa server. Makipag-ugnayan sa IT." });
    }
};

module.exports = { loginUser };