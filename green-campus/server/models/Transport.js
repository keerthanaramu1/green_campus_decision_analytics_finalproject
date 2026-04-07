const mongoose = require('mongoose');

const TransportSchema = new mongoose.Schema({
  type: { type: String, enum: ['bus', 'cycle', 'ev', 'carpool', 'walk', 'private'], required: true },
  trips: { type: Number, required: true },
  distance: { type: Number, required: true }, // km
  carbonEmissions: { type: Number, default: 0 }, // kg CO2
  passengers: { type: Number, default: 1 },
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Transport', TransportSchema);
