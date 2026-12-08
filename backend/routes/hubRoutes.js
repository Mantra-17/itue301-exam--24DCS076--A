const express = require('express');
const { getHubs, toggleHub, createHub } = require('../controllers/hubController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/', getHubs);
router.post('/', authGuard, authorize('admin'), createHub);
router.patch('/:id', authGuard, authorize('agent', 'admin'), toggleHub);

module.exports = router;
