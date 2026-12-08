const SERVICE_TYPES = ['standard', 'express'];

// Runs before the controller, so a bad body never reaches the database
function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (!originHubId) {
    errors.push('originHubId is required');
  }
  if (typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    errors.push('destinationCity must be a non-empty string');
  }
  if (typeof weightKg !== 'number' || Number.isNaN(weightKg)) {
    errors.push('weightKg must be a number');
  }
  if (serviceType !== undefined && !SERVICE_TYPES.includes(serviceType)) {
    errors.push('serviceType must be standard or express');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Invalid parcel details', errors });
  }

  next();
}

module.exports = validateParcel;
