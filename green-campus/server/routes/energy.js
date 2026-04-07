const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Energy = require('../models/Energy');

// GET all energy records
router.get('/', auth, async (req, res) => {
  try {
    const { year, month } = req.query;
    let filter = {};
    if (year) filter.year = parseInt(year);
    if (month) filter.month = parseInt(month);
    const records = await Energy.find(filter).populate('recordedBy', 'name').sort({ year: -1, month: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// POST new energy record
router.post('/', auth, async (req, res) => {
  try {
    const record = new Energy({ ...req.body, recordedBy: req.user.id });
    await record.save();
    res.json(record);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// GET energy analytics
router.get('/analytics', auth, async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    const data = await Energy.aggregate([
      { $match: { year: currentYear } },
      { $group: {
        _id: '$month',
        totalConsumption: { $sum: '$consumption' },
        totalSolar: { $sum: '$solarGeneration' },
        totalEmissions: { $sum: '$carbonEmissions' },
        totalCost: { $sum: '$cost' },
        avgRenewable: { $avg: '$renewablePercentage' }
      }},
      { $sort: { _id: 1 } }
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// DELETE energy record
router.delete('/:id', auth, async (req, res) => {
  try {
    await Energy.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
