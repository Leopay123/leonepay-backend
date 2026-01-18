// routes/transferRoutes.js
const express = require('express');
const router = express.Router();
const transferController = require('../controllers/transferController');
const authMiddleware = require('../middleware/authMiddleware');


// POST /api/transfer
router.post('/', authMiddleware, transferController.transfer);

module.exports = router;

