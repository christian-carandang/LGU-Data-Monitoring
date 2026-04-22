const express = require('express');
const router = express.Router();
const multer = require('multer');
const dbPool = require('../config/database');
const verifyToken = require('../middlewares/verifyToken');
const { 
    sendFile, 
    getInbox, 
    markAsReceived, 
    getOutgoing, 
    getForwardableFiles, 
    forwardFile, 
    getOfficeReport, 
    markAsSeen, 
    getFileHistory 
} = require('../controllers/fileController');

const storage = multer.diskStorage({
    destination: (req, file, cb) => { cb(null, 'uploads/'); },
    filename: (req, file, cb) => { cb(null, Date.now() + '-' + file.originalname); }
});
const upload = multer({ storage: storage });

// 1. ENDPOINT: Recent Global Activities (HR Dashboard) - UPDATED
router.get('/recent-global', verifyToken, async (req, res) => {
    try {
        const [rows] = await dbPool.execute(`
            SELECT 
                r.id as routing_id, f.file_name, f.title, f.document_type as type, 
                r.status, r.sent_date as date,
                u.full_name as sender_name, o.office_name as sender_office
            FROM document_routings r
            JOIN files f ON r.file_id = f.id
            JOIN users u ON r.sender_id = u.id
            JOIN offices o ON u.office_id = o.id
            ORDER BY r.sent_date DESC LIMIT 10
        `);
        // Ibinabalik bilang 'activities' para sa frontend setRecentGlobalActivities
        res.status(200).json({ activities: rows });
    } catch (error) {
        console.error("Global Activity Error:", error);
        res.status(500).json({ message: 'Error fetching global activities.' });
    }
});

// 2. Iba pang File Routes
router.get('/incoming', verifyToken, getInbox);
router.post('/send', verifyToken, upload.single('document'), sendFile);
router.get('/inbox', verifyToken, getInbox);
router.get('/outgoing', verifyToken, getOutgoing);
router.put('/receive/:routing_id', verifyToken, markAsReceived);
router.put('/seen/:routing_id', verifyToken, markAsSeen);
router.get('/forwardable', verifyToken, getForwardableFiles);
router.post('/forward', verifyToken, forwardFile);
router.get('/report', verifyToken, getOfficeReport);
router.get('/history/:file_id', verifyToken, getFileHistory);

module.exports = router;