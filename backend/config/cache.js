const NodeCache = require('node-cache');

// One shared in-memory cache for the whole app. Entries expire after 60 seconds.
const cache = new NodeCache({ stdTTL: 60 });

module.exports = cache;
