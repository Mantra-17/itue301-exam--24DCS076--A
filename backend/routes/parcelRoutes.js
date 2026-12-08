const express = require('express');
const {
  createParcel,
  getMyParcels,
  getAllParcels,
  cancelParcel,
  updateStatus,
} = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

// Every parcel route needs a logged-in user
router.use(authGuard);

router.post('/', authorize('customer'), validateParcel, createParcel);
router.get('/my', authorize('customer'), getMyParcels);
router.get('/', authorize('agent', 'admin'), getAllParcels);
router.patch('/:id/cancel', cancelParcel);
router.patch('/:id/status', authorize('agent', 'admin'), updateStatus);

module.exports = router;
