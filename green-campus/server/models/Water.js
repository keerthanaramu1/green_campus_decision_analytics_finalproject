const mongoose = require('mongoose');

const WaterSchema = new mongoose.Schema({
  location: { type: String, required: true },
  consumption: { type: Number, required: true }, // liters
  recycled: { type: Number, default: 0 }, // liters
  rainwaterHarvested: { type: Number, default: 0 }, // liters
  leakageDetected: { type: Boolean, default: false },
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Water', WaterSchema);
