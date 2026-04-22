const dbPool = require('../config/database');

// 1. Function para mag-SEND ng bagong file sa isa o maraming opisina (UPDATED)
const sendFile = async (req, res) => {
    // Kukunin natin ang receiver_office_ids (na naging JSON string mula sa frontend)
    const { receiver_office_ids, title, document_type, subject, validity_date } = req.body;
    const sender_id = req.user.id;
    const uploader_office_id = req.user.office_id;

    if (!req.file) {
        return res.status(400).json({ message: 'Walang kalakip na dokumento o file.' });
    }

    // Siguraduhing na-parse ang array ng mga IDs mula sa text format pabalik sa listahan
    let parsedReceiverIds = [];
    try {
        parsedReceiverIds = JSON.parse(receiver_office_ids);
    } catch (e) {
        return res.status(400).json({ message: 'May mali sa listahan ng tatanggap.' });
    }

    if (!parsedReceiverIds || parsedReceiverIds.length === 0) {
        return res.status(400).json({ message: 'Kailangan pumili ng kahit isang opisina na tatanggap.' });
    }

    const file_name = req.file.originalname;
    const file_path = req.file.path; 
    const file_type = req.file.mimetype; 

    try {
        // I-save MUNA ang File / Data sa Database (IISANG BESES LANG ITO)
        const [fileResult] = await dbPool.execute(
            `INSERT INTO files (uploader_id, office_id, title, document_type, subject, validity_date, file_name, file_path, file_type) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                sender_id, 
                uploader_office_id, 
                title || 'Walang Titulo', 
                document_type || 'Other', 
                subject || '', 
                validity_date ? validity_date : null, 
                file_name, 
                file_path, 
                file_type
            ]
        );

        const newFileId = fileResult.insertId;

        // IKALAWANG HAKBANG: I-loop at i-save ang bawat receiver id sa document_routings
        // Ibig sabihin, isang file lang pero maraming naghihintay na "Acknowledge" (1-to-Many Relationship)
        const routingPromises = parsedReceiverIds.map(receiver_id => {
            return dbPool.execute(
                'INSERT INTO document_routings (file_id, sender_id, receiver_office_id, status, sent_date) VALUES (?, ?, ?, ?, NOW())',
                [newFileId, sender_id, receiver_id, 'SENT']
            );
        });

        await Promise.all(routingPromises);

        res.status(201).json({ message: 'Matagumpay na naipadala ang file sa lahat ng odpisina!' });
    } catch (error) {
        res.status(500).json({ message: 'May problema sa pag-save ng file sa database.', error: error.message });
    }
};

// 2. Function para makita ang INCOMING (Kasama na ang bagong columns)
const getInbox = async (req, res) => {
    const my_office_id = req.user.office_id;
    try {
        const [inboxFiles] = await dbPool.execute(`
            SELECT 
                r.id as routing_id, f.id as file_id, f.file_name, f.file_type as system_type, 
                f.title, f.document_type as file_type, f.subject, f.validity_date,
                f.created_at, f.file_path, r.status, r.sent_date, r.seen_date, r.received_date,
                u.full_name as sender_name, o.office_name as sender_office
            FROM document_routings r
            JOIN files f ON r.file_id = f.id
            JOIN users u ON r.sender_id = u.id
            JOIN offices o ON f.office_id = o.id
            WHERE r.receiver_office_id = ?
            ORDER BY r.sent_date DESC
        `, [my_office_id]);

        res.status(200).json({ inbox: inboxFiles });
    } catch (error) {
        res.status(500).json({ message: 'May problema sa pagkuha ng incoming documents.', error: error.message });
    }
};

// 3. Function kapag Ni-receive / Tinanggap na ang file
const markAsReceived = async (req, res) => {
    const { routing_id } = req.params;
    try {
        await dbPool.execute(
            'UPDATE document_routings SET status = ?, received_date = NOW() WHERE id = ?',
            ['RECEIVED', routing_id]
        );
        res.status(200).json({ message: 'Na-mark na bilang RECEIVED.' });
    } catch (error) {
        res.status(500).json({ message: 'May problema sa pag-update ng status.', error: error.message });
    }
};

// 4. Function para makita ang OUTGOING
const getOutgoing = async (req, res) => {
    const my_office_id = req.user.office_id;
    try {
        const [outgoingFiles] = await dbPool.execute(`
            SELECT 
                r.id as routing_id, f.id as file_id, f.file_name, f.document_type as file_type, 
                f.title, f.file_path, r.status, r.sent_date,
                o.office_name as receiver_office
            FROM document_routings r
            JOIN files f ON r.file_id = f.id
            JOIN users u ON r.sender_id = u.id
            JOIN offices o ON r.receiver_office_id = o.id
            WHERE u.office_id = ?
            ORDER BY r.sent_date DESC
        `, [my_office_id]);

        res.status(200).json({ outgoing: outgoingFiles });
    } catch (error) {
        res.status(500).json({ message: 'May problema sa pagkuha ng outgoing documents.', error: error.message });
    }
};

// 5. Function: Kunin ang mga files na pwedeng i-FORWARD
const getForwardableFiles = async (req, res) => {
    const my_office_id = req.user.office_id;
    try {
        const [files] = await dbPool.execute(`
            SELECT DISTINCT f.id as file_id, f.file_name, f.document_type as file_type, f.title 
            FROM files f
            LEFT JOIN document_routings r ON f.id = r.file_id
            WHERE f.office_id = ? OR (r.receiver_office_id = ? AND r.status = 'RECEIVED')
        `, [my_office_id, my_office_id]);

        res.status(200).json({ files });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching forwardable files.', error: error.message });
    }
};

// 6. Function: Pag-FORWARD ng dokumento sa ibang opisina
const forwardFile = async (req, res) => {
    const { file_id, receiver_office_id } = req.body;
    const sender_id = req.user.id;

    if (!file_id || !receiver_office_id) {
        return res.status(400).json({ message: 'Kumpletuhin ang mga kinakailangang field.' });
    }

    try {
        await dbPool.execute(
            'INSERT INTO document_routings (file_id, sender_id, receiver_office_id, status, sent_date) VALUES (?, ?, ?, ?, NOW())',
            [file_id, sender_id, receiver_office_id, 'SENT']
        );
        res.status(201).json({ message: 'Ang dokumento ay matagumpay na nai-forward!' });
    } catch (error) {
        res.status(500).json({ message: 'May problema sa pag-forward ng dokumento.', error: error.message });
    }
};

// 7. Function: Kunin ang REPORT / LOGS ng isang opisina
const getOfficeReport = async (req, res) => {
    const my_office_id = req.user.office_id;
    try {
        const [[incomingStats]] = await dbPool.execute('SELECT COUNT(*) as total FROM document_routings WHERE receiver_office_id = ?', [my_office_id]);
        const [[outgoingStats]] = await dbPool.execute('SELECT COUNT(*) as total FROM document_routings r JOIN users u ON r.sender_id = u.id WHERE u.office_id = ?', [my_office_id]);
        
        const [recentLogs] = await dbPool.execute(`
            SELECT 'INCOMING' as type, f.title, f.file_name, o.office_name as other_office, r.sent_date as date, r.status
            FROM document_routings r
            JOIN files f ON r.file_id = f.id
            JOIN users u ON r.sender_id = u.id
            JOIN offices o ON u.office_id = o.id
            WHERE r.receiver_office_id = ?
            UNION ALL
            SELECT 'OUTGOING' as type, f.title, f.file_name, o.office_name as other_office, r.sent_date as date, r.status
            FROM document_routings r
            JOIN files f ON r.file_id = f.id
            JOIN users u ON r.sender_id = u.id
            JOIN offices o ON r.receiver_office_id = o.id
            WHERE u.office_id = ?
            ORDER BY date DESC LIMIT 100
        `, [my_office_id, my_office_id]);

        res.status(200).json({
            total_incoming: incomingStats.total,
            total_outgoing: outgoingStats.total,
            logs: recentLogs
        });
    } catch (error) {
        res.status(500).json({ message: 'Error sa pag-generate ng report.', error: error.message });
    }
};

// 8. Function: Awtomatikong magiging 'SEEN' kapag binuksan ang dokumento
const markAsSeen = async (req, res) => {
    const { routing_id } = req.params;
    try {
        await dbPool.execute(
            "UPDATE document_routings SET status = 'SEEN', seen_date = NOW() WHERE id = ? AND status = 'SENT'",
            [routing_id]
        );
        res.status(200).json({ message: 'Dokumento ay nabuksan na (SEEN).' });
    } catch (error) {
        res.status(500).json({ message: 'Error sa pag-update ng status.', error: error.message });
    }
};

// 9. Function: Kunin ang buong "Transaction Ledger / History" ng isang partikular na file
const getFileHistory = async (req, res) => {
    const { file_id } = req.params;
    try {
        const [origin] = await dbPool.execute(`
            SELECT 'ORIGIN' as action, o.office_name as office, u.full_name as user, f.created_at as date
            FROM files f
            JOIN users u ON f.uploader_id = u.id
            JOIN offices o ON f.office_id = o.id
            WHERE f.id = ?
        `, [file_id]);

        const [routings] = await dbPool.execute(`
            SELECT r.status as action, o.office_name as office, u.full_name as user, 
                   COALESCE(r.received_date, r.seen_date, r.sent_date) as date
            FROM document_routings r
            JOIN offices o ON r.receiver_office_id = o.id
            JOIN users u ON r.sender_id = u.id
            WHERE r.file_id = ?
            ORDER BY r.sent_date ASC
        `, [file_id]);

        const fullHistory = [...origin, ...routings];

        res.status(200).json({ history: fullHistory });
    } catch (error) {
        res.status(500).json({ message: 'Error sa pagkuha ng history ng file.', error: error.message });
    }
};

module.exports = {
    sendFile,
    getInbox,
    markAsReceived,
    getOutgoing,
    getForwardableFiles,
    forwardFile,
    getOfficeReport,
    markAsSeen,
    getFileHistory
};