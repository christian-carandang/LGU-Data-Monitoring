const dbPool = require('../config/database');

// 1. ADD OPISINA (Gumagawa ng bagong opisina)
const addOffice = async (req, res) => {
    const { office_name, theme_color } = req.body;
    try {
        const [result] = await dbPool.execute(
            'INSERT INTO offices (office_name, theme_color) VALUES (?, ?)',
            [office_name, theme_color || '#1e293b'] 
        );
        res.status(201).json({ 
            message: 'Matagumpay na naidagdag ang bagong opisina!', 
            office_id: result.insertId 
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Umiiral na ang pangalan ng opisinang ito.' });
        }
        res.status(500).json({ message: 'May problema sa server.', error: error.message });
    }
};

// 2. EDIT / MODIFY OPISINA
const editOffice = async (req, res) => {
    const { id } = req.params; 
    const { office_name, theme_color } = req.body;
    try {
        await dbPool.execute(
            'UPDATE offices SET office_name = ?, theme_color = ? WHERE id = ?',
            [office_name, theme_color, id]
        );
        res.status(200).json({ message: 'Na-update na ang impormasyon ng opisina.' });
    } catch (error) {
        res.status(500).json({ message: 'Error sa pag-update.', error: error.message });
    }
};

// 3. GET OFFICES
const getOffices = async (req, res) => {
    try {
        const [rows] = await dbPool.execute('SELECT * FROM offices ORDER BY office_name ASC');
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching offices.' });
    }
};

// 4. DEACTIVATE OFFICE
const deactivateOffice = async (req, res) => {
    const { id } = req.params;
    try {
        await dbPool.execute('UPDATE offices SET is_active = 0 WHERE id = ?', [id]);
        res.status(200).json({ message: 'Opisina ay de-activated na.' });
    } catch (error) {
        res.status(500).json({ message: 'Error deactivating office.' });
    }
};

// 5. RESTORE OFFICE
const restoreOffice = async (req, res) => {
    const { id } = req.params;
    try {
        await dbPool.execute('UPDATE offices SET is_active = 1 WHERE id = ?', [id]);
        res.status(200).json({ message: 'Opisina ay na-restore na.' });
    } catch (error) {
        res.status(500).json({ message: 'Error restoring office.' });
    }
};

// 6. GET ANALYTICS (Dashboard Stats) - UPDATED KEYS FOR FRONTEND
const getDashboardStats = async (req, res) => {
    try {
        const [[users]] = await dbPool.execute('SELECT COUNT(*) as total FROM users WHERE is_active = 1');
        const [[offices]] = await dbPool.execute('SELECT COUNT(*) as total FROM offices WHERE is_active = 1');
        const [[totalFiles]] = await dbPool.execute('SELECT COUNT(*) as total FROM document_routings');

        // Ginawang camelCase ang keys para tugma sa App.jsx state
        res.status(200).json({
            totalUsers: users.total,
            registeredOffices: offices.total,
            globalTransactions: totalFiles.total,
            systemHealth: '100%'
        });
    } catch (error) {
        res.status(500).json({ message: 'Error sa pagkuha ng analytics.', error: error.message });
    }
};

// 7. GET ALL TRANSACTIONS
const getAllTransactions = async (req, res) => {
    try {
        const [transactions] = await dbPool.execute(`
            SELECT 
                r.id as routing_id, f.file_name, f.file_type, f.created_at, f.file_path, 
                r.status, r.sent_date, r.seen_date, r.received_date,
                u.full_name as sender_name, o1.office_name as sender_office,
                o2.office_name as receiver_office
            FROM document_routings r
            JOIN files f ON r.file_id = f.id
            JOIN users u ON r.sender_id = u.id
            JOIN offices o1 ON f.office_id = o1.id
            JOIN offices o2 ON r.receiver_office_id = o2.id
            ORDER BY r.sent_date DESC
        `);
        res.status(200).json({ transactions });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching transactions.' });
    }
};

module.exports = {
    addOffice,
    editOffice,
    getOffices,
    deactivateOffice,
    restoreOffice,
    getDashboardStats,
    getAllTransactions
};