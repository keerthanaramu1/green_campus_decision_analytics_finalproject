const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Waste = require('../models/Waste');

router.get('/', auth, async (req, res) => {
  try {
    const { year, month } = req.query;
    let filter = {};
    if (year) filter.year = parseInt(year);
    if (month) filter.month = parseInt(month);
    const records = await Waste.find(filter).populate('recordedBy', 'name').sort({ year: -1, month: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const record = new Waste({ ...req.body, recordedBy: req.user.id });
    await record.save();
    res.json(record);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.get('/analytics', auth, async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    const data = await Waste.aggregate([
      { $match: { year: currentYear } },
      { $group: {
        _id: { month: '$month', category: '$category' },
        totalQuantity: { $sum: '$quantity' },
        totalRecycled: { $sum: '$recycled' },
        totalComposted: { $sum: '$composted' }
      }},
      { $sort: { '_id.month': 1 } }
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await Waste.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
