const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');

function generateTrackingId() {
  const time = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SWP-${time}-${random}`;
}

exports.createParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;
    if (!originHubId) return res.status(400).json({ success: false, message: 'Origin hub is required.' });
    const hub = await Hub.findById(originHubId);
    if (!hub) return res.status(404).json({ success: false, message: 'Origin hub not found.' });
    if (!hub.isOperational) return res.status(400).json({ success: false, message: 'Selected hub is not operational.' });

    const baseCharge = 50 + (20 * weightKg);
    const charge = Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge);

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge
    });

    const customer = await Customer.findById(req.user.id).select('email');
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : ''
    });

    res.status(201).json({ success: true, data: parcel });
  } catch (error) {
    next(error);
  }
};

exports.getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: parcels });
  } catch (error) {
    next(error);
  }
};

exports.cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' });
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcels.' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled.' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    res.status(200).json({ success: true, data: parcel });
  } catch (error) {
    next(error);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' });
    const nextStatus = {
      booked: 'in-transit',
      'in-transit': 'out-for-delivery',
      'out-for-delivery': 'delivered'
    }[parcel.status];
    if (!nextStatus || req.body.status !== nextStatus) {
      return res.status(400).json({ success: false, message: 'Only the immediate next status transition is permitted.' });
    }
    parcel.status = nextStatus;
    await parcel.save();
    res.status(200).json({ success: true, data: parcel });
  } catch (error) {
    next(error);
  }
};
