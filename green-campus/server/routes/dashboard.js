const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Energy = require('../models/Energy');
const Waste = require('../models/Waste');
const Water = require('../models/Water');
const Transport = require('../models/Transport');

router.get('/summary', auth, async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;

    const [energyStats, wasteStats, waterStats, transportStats] = await Promise.all([
      Energy.aggregate([
        { $match: { year: currentYear } },
        { $group: { _id: null, totalConsumption: { $sum: '$consumption' }, totalSolar: { $sum: '$solarGeneration' }, totalEmissions: { $sum: '$carbonEmissions' } } }
      ]),
      Waste.aggregate([
        { $match: { year: currentYear } },
        { $group: { _id: null, totalWaste: { $sum: '$quantity' }, totalRecycled: { $sum: '$recycled' }, totalComposted: { $sum: '$composted' } } }
      ]),
      Water.aggregate([
        { $match: { year: currentYear } },
        { $group: { _id: null, totalConsumption: { $sum: '$consumption' }, totalRecycled: { $sum: '$recycled' }, totalRainwater: { $sum: '$rainwaterHarvested' } } }
      ]),
      Transport.aggregate([
        { $match: { year: currentYear } },
        { $group: { _id: null, totalEmissions: { $sum: '$carbonEmissions' }, totalTrips: { $sum: '$trips' } } }
      ])
    ]);

    const energy = energyStats[0] || { totalConsumption: 0, totalSolar: 0, totalEmissions: 0 };
    const waste = wasteStats[0] || { totalWaste: 0, totalRecycled: 0, totalComposted: 0 };
    const water = waterStats[0] || { totalConsumption: 0, totalRecycled: 0, totalRainwater: 0 };
    const transport = transportStats[0] || { totalEmissions: 0, totalTrips: 0 };

    const recyclingRate = waste.totalWaste > 0 ? ((waste.totalRecycled + waste.totalComposted) / waste.totalWaste * 100).toFixed(1) : 0;
    const renewableRate = energy.totalConsumption > 0 ? (energy.totalSolar / energy.totalConsumption * 100).toFixed(1) : 0;
    const waterRecoveryRate = water.totalConsumption > 0 ? ((water.totalRecycled + water.totalRainwater) / water.totalConsumption * 100).toFixed(1) : 0;
    const totalCarbonFootprint = (energy.totalEmissions + transport.totalEmissions).toFixed(1);

    // Green Score (0-100)
    const greenScore = Math.min(100, Math.round(
      (parseFloat(recyclingRate) * 0.25) +
      (parseFloat(renewableRate) * 0.35) +
      (parseFloat(waterRecoveryRate) * 0.2) +
      (Math.max(0, 20 - totalCarbonFootprint / 100) * 1)
    ));

    res.json({
      energy: { ...energy, renewableRate },
      waste: { ...waste, recyclingRate },
      water: { ...water, waterRecoveryRate },
      transport,
      totalCarbonFootprint,
      greenScore,
      year: currentYear
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
