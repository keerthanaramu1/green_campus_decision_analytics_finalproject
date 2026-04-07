const mongoose = require('mongoose');

const WasteSchema = new mongoose.Schema({
  category: { type: String, enum: ['organic', 'recyclable', 'hazardous', 'general'], required: true },
  quantity: { type: Number, required: true }, // kg
  recycled: { type: Number, default: 0 }, // kg
  composted: { type: Number, default: 0 }, // kg
  landfill: { type: Number, default: 0 }, // kg
  location: { type: String, required: true },
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Waste', WasteSchema);
