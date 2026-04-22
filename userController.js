const dbPool = require('../config/database');
const bcrypt = require('bcrypt');

// Function para makagawa ng bagong Employee Account (HR Only)
const createUser = async (req, res) => {
    const { office_id, role, username, password, full_name } = req.body;

    // Default na role ay 'EMPLOYEE' kung walang nilagay
    const assignedRole = role || 'EMPLOYEE';

    try {
        // 1. I-encrypt ang password bago i-save sa database
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 2. I-save sa 'users' table
        const [result] = await dbPool.execute(
            'INSERT INTO users (office_id, role, username, password_hash, full_name) VALUES (?, ?, ?, ?, ?)',
            [office_id, assignedRole, username, hashedPassword, full_name]
        );

        res.status(201).json({ 
            message: 'Matagumpay na nagawa ang bagong account!', 
            user_id: result.insertId 
        });
    } catch (error) {
        // Error code kapag may kapareho nang username sa database
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Umiiral na ang username na ito. Gumamit ng iba.' });
        }
        res.status(500).json({ message: 'May problema sa server.', error: error.message });
    }
};

// BAGONG FUNCTION: Kunin ang listahan ng lahat ng naka-rehistrong users
const getAllUsers = async (req, res) => {
    try {
        const [users] = await dbPool.execute(
            'SELECT id, full_name, username, role, is_active FROM users ORDER BY full_name ASC'
        );
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: 'May problema sa pagkuha ng listahan ng mga users.', error: error.message });
    }
};

module.exports = { createUser, getAllUsers };