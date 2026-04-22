const express = require('express');
const router = express.Router();

// I-import natin yung ginawa mong controller logic
const { loginUser } = require('../controllers/authController');

// Ito ang URL endpoint: http://localhost:5000/api/auth/login
// Kapag may nag-POST request dito, tatawagin niya yung 'loginUser' function
router.post('/login', loginUser);

module.exports = router;