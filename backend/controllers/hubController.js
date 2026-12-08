const NodeCache = require('node-cache');
const Hub = require('../models/Hub');

const hubCache = new NodeCache({ stdTTL: 60 });

exports.getHubs = async (req, res, next) => {
  try {
    const cached = hubCache.get('hubs:all');
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, data: cached });
    }
    const hubs = await Hub.find().sort({ name: 1 });
    hubCache.set('hubs:all', hubs);
    res.set('X-Cache', 'MISS');
    return res.status(200).json({ success: true, data: hubs });
  } catch (error) {
    next(error);
  }
};

exports.updateHub = async (req, res, next) => {
  try {
    const hub = await Hub.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found.' });
    hubCache.del('hubs:all');
    res.status(200).json({ success: true, data: hub });
  } catch (error) {
    next(error);
  }
};
