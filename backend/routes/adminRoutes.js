const express = require('express');
const { getStats, getUsers, updateUserRole } = require('../controllers/adminController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Every route in this file is admin only
router.use(authGuard, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.patch('/users/:id/role', updateUserRole);

module.exports = router;
