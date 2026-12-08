const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');

const { STATUS_FLOW } = Parcel;

// charge = 50 + 20 * weightKg, x1.5 for express, rounded to nearest rupee
function calculateCharge(weightKg, serviceType) {
  let charge = 50 + 20 * weightKg;
  if (serviceType === 'express') {
    charge = charge * 1.5;
  }
  return Math.round(charge);
}

// SP + last 8 digits of the timestamp + 4 random digits, e.g. SP482910371234
function generateTrackingId() {
  const time = Date.now().toString().slice(-8);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `SP${time}${random}`;
}

// POST /api/v1/parcels  (customer)
async function createParcel(req, res) {
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

  const hub = await Hub.findById(originHubId);
  if (!hub || !hub.isOperational) {
    return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
  }

  // Any "charge" sent by the client is ignored, the server always calculates it
  const parcel = await Parcel.create({
    trackingId: generateTrackingId(),
    customerId: req.user.id,
    originHubId,
    destinationCity,
    weightKg,
    serviceType,
    charge: calculateCharge(weightKg, serviceType),
  });

  const customer = await Customer.findById(req.user.id);

  // Respond first. The notification runs in the background through the event listener.
  res.status(201).json({ success: true, parcel });

  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    email: customer ? customer.email : 'unknown',
  });
}

// GET /api/v1/parcels/my  (customer)
async function getMyParcels(req, res) {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city');

  res.status(200).json({ success: true, count: parcels.length, parcels });
}

// GET /api/v1/parcels  (agent) - recent parcels so the agent can update them
async function getAllParcels(req, res) {
  const parcels = await Parcel.find()
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('originHubId', 'name city')
    .populate('customerId', 'name phone');

  res.status(200).json({ success: true, count: parcels.length, parcels });
}

// PATCH /api/v1/parcels/:id/cancel  (owner only)
async function cancelParcel(req, res) {
  const parcel = await Parcel.findById(req.params.id);

  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found' });
  }
  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own parcels' });
  }
  if (parcel.status !== 'booked') {
    return res.status(400).json({ success: false, message: `Cannot cancel a parcel that is ${parcel.status}` });
  }

  parcel.status = 'cancelled';
  await parcel.save();
  await parcel.populate('originHubId', 'name city');

  res.status(200).json({ success: true, parcel });
}

// PATCH /api/v1/parcels/:id/status  (agent)
// Body { status } is optional. If sent, it must be exactly the next step.
async function updateStatus(req, res) {
  const parcel = await Parcel.findById(req.params.id);

  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found' });
  }

  const currentIndex = STATUS_FLOW.indexOf(parcel.status);
  if (currentIndex === -1 || currentIndex === STATUS_FLOW.length - 1) {
    return res.status(400).json({ success: false, message: `Parcel is ${parcel.status}, it cannot move further` });
  }

  const nextStatus = STATUS_FLOW[currentIndex + 1];
  const requested = req.body && req.body.status;

  if (requested && STATUS_FLOW.indexOf(requested) !== currentIndex + 1) {
    return res.status(400).json({
      success: false,
      message: `Invalid move from ${parcel.status} to ${requested}. Next allowed status is ${nextStatus}`,
    });
  }

  parcel.status = nextStatus;
  await parcel.save();

  res.status(200).json({ success: true, parcel });
}

module.exports = { createParcel, getMyParcels, getAllParcels, cancelParcel, updateStatus };
