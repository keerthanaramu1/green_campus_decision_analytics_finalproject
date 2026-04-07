const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Water = require('../models/Water');

router.get('/', auth, async (req, res) => {
  try {
    const records = await Water.find().populate('recordedBy', 'name').sort({ year: -1, month: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const record = new Water({ ...req.body, recordedBy: req.user.id });
    await record.save();
    res.json(record);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.get('/analytics', auth, async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    const data = await Water.aggregate([
      { $match: { year: currentYear } },
      { $group: {
        _id: '$month',
        totalConsumption: { $sum: '$consumption' },
        totalRecycled: { $sum: '$recycled' },
        totalRainwater: { $sum: '$rainwaterHarvested' }
      }},
      { $sort: { _id: 1 } }
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await Water.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
