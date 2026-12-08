const Customer = require('../models/Customer');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');

const ROLES = ['customer', 'agent', 'admin'];

// Turns [{ _id: 'booked', count: 3 }, ...] into { booked: 3, ... }
function toCountMap(groups) {
  return groups.reduce((map, g) => ({ ...map, [g._id]: g.count }), {});
}

// GET /api/v1/admin/stats
async function getStats(req, res) {
  const [parcelsByStatus, revenue, usersByRole, totalHubs, operationalHubs] = await Promise.all([
    Parcel.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Parcel.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$charge' } } },
    ]),
    Customer.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Hub.countDocuments(),
    Hub.countDocuments({ isOperational: true }),
  ]);

  const byStatus = toCountMap(parcelsByStatus);

  res.status(200).json({
    success: true,
    stats: {
      totalParcels: Object.values(byStatus).reduce((sum, n) => sum + n, 0),
      parcelsByStatus: byStatus,
      revenue: revenue.length > 0 ? revenue[0].total : 0,
      usersByRole: toCountMap(usersByRole),
      hubs: { total: totalHubs, operational: operationalHubs },
    },
  });
}

// GET /api/v1/admin/users  (password is never selected because of select: false)
async function getUsers(req, res) {
  const users = await Customer.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: users.length, users });
}

// PATCH /api/v1/admin/users/:id/role   body: { role }
async function updateUserRole(req, res) {
  const { role } = req.body || {};

  if (!ROLES.includes(role)) {
    return res.status(400).json({ success: false, message: 'Role must be customer, agent or admin' });
  }
  // Stops an admin from accidentally removing their own admin access
  if (req.params.id === req.user.id) {
    return res.status(400).json({ success: false, message: 'You cannot change your own role' });
  }

  const user = await Customer.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true });

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.status(200).json({ success: true, user });
}

module.exports = { getStats, getUsers, updateUserRole };
