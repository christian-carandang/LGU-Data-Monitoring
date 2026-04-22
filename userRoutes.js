const express = require('express');
const router = express.Router();

const verifyToken = require('../middlewares/verifyToken');
const checkRole = require('../middlewares/checkRole');
const { createUser, getAllUsers } = require('../controllers/userController');

// BAGONG URL: Para makita ang lahat ng users (GET request) -> http://localhost:5000/api/users/all
// Pinoprotektahan ito ng verifyToken at checkRole (Tanging HR_ADMIN lang ang makakakuha)
router.get('/all', verifyToken, checkRole(['HR_ADMIN']), getAllUsers);

// URL para makapag-add ng user (POST request) -> http://localhost:5000/api/users/add
router.post('/add', verifyToken, checkRole(['HR_ADMIN']), createUser);

module.exports = router;