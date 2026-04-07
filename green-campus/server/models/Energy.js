const mongoose = require('mongoose');

const EnergySchema = new mongoose.Schema({
  building: { type: String, required: true },
  consumption: { type: Number, required: true }, // kWh
  renewablePercentage: { type: Number, default: 0 },
  solarGeneration: { type: Number, default: 0 }, // kWh
  carbonEmissions: { type: Number, default: 0 }, // kg CO2
  cost: { type: Number, default: 0 }, // INR
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Energy', EnergySchema);
