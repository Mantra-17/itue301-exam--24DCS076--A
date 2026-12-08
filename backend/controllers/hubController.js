const Hub = require('../models/Hub');
const cache = require('../config/cache');

const HUBS_KEY = 'hubs:all';

// GET /api/v1/hubs  (public, cached for 60s)
async function getHubs(req, res) {
  const cached = cache.get(HUBS_KEY);

  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({ success: true, count: cached.length, hubs: cached });
  }

  const hubs = await Hub.find().sort({ city: 1 }).lean();
  cache.set(HUBS_KEY, hubs);

  res.set('X-Cache', 'MISS');
  res.status(200).json({ success: true, count: hubs.length, hubs });
}

// PATCH /api/v1/hubs/:id  (agent) - flips isOperational
async function toggleHub(req, res) {
  const hub = await Hub.findById(req.params.id);

  if (!hub) {
    return res.status(404).json({ success: false, message: 'Hub not found' });
  }

  hub.isOperational = !hub.isOperational;
  await hub.save();

  // Data changed, so throw away the cached list. Next GET will be a MISS with fresh data.
  cache.del(HUBS_KEY);

  res.status(200).json({ success: true, hub });
}

module.exports = { getHubs, toggleHub };
