const express = require('express');
const router = express.Router();

// I-import ang security guard para masigurong nakalogin ang HR bago makapag-modify
const verifyToken = require('../middlewares/verifyToken');

// I-import ang mga functions mula sa ating na-update na HR Controller
const { 
    addOffice, 
    editOffice, 
    getOffices, 
    deactivateOffice, 
    restoreOffice, 
    getDashboardStats,
    getAllTransactions
} = require('../controllers/hrController');

// URL para sa mga Statistics ng HR Dashboard (Gumagamit ng GET)
router.get('/dashboard-stats', verifyToken, getDashboardStats);

// BAGONG URL: Para sa Global Data Monitor ng HR (Kinukuha ang lahat ng transaksyon)
router.get('/all-transactions', verifyToken, getAllTransactions);

// URL para kunin ang masterlist ng mga opisina (Gumagamit ng GET)
router.get('/offices', verifyToken, getOffices);

// URL para mag-add ng bagong opisina (Gumagamit ng POST)
router.post('/office', verifyToken, addOffice);

// URL para mag-edit o modify ng opisina (Gumagamit ng PUT)
router.put('/office/:id', verifyToken, editOffice);

// URL para mag-Delete (Deactivate / Soft Delete) ng opisina (Gumagamit ng PUT)
router.put('/office/:id/deactivate', verifyToken, deactivateOffice);

// URL para mag-Restore ng opisina mula sa pagka-delete (Gumagamit ng PUT)
router.put('/office/:id/restore', verifyToken, restoreOffice);

module.exports = router;