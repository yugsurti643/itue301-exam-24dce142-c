const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const { createParcel, getMyParcels, cancelParcel, updateStatus } = require('../controllers/parcelController');
const router = express.Router();

router.post('/', authGuard, validateParcel, createParcel);
router.get('/my', authGuard, getMyParcels);
router.patch('/:id/cancel', authGuard, cancelParcel);
router.patch('/:id/status', authGuard, authorize('agent', 'admin'), updateStatus);

module.exports = router;
