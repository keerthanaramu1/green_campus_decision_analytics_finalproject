const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

const recommendations = [
  {
    id: 1,
    category: 'energy',
    title: 'Install Smart Meters',
    description: 'Deploy IoT-based smart meters in all buildings to monitor real-time energy consumption and identify wastage patterns.',
    impact: 'high',
    estimatedSavings: '15-20% energy reduction',
    cost: '₹2,50,000',
    priority: 1,
    tags: ['IoT', 'monitoring', 'savings']
  },
  {
    id: 2,
    category: 'energy',
    title: 'Solar Panel Expansion',
    description: 'Expand rooftop solar capacity by 50 kW on the main academic blocks to increase renewable energy share.',
    impact: 'high',
    estimatedSavings: '30% reduction in grid dependency',
    cost: '₹18,00,000',
    priority: 2,
    tags: ['solar', 'renewable', 'long-term']
  },
  {
    id: 3,
    category: 'waste',
    title: 'Segregation at Source',
    description: 'Implement color-coded waste bins across campus with awareness campaigns to improve recycling rates.',
    impact: 'medium',
    estimatedSavings: '40% increase in recyclable recovery',
    cost: '₹75,000',
    priority: 1,
    tags: ['recycling', 'awareness', 'quick-win']
  },
  {
    id: 4,
    category: 'waste',
    title: 'Biogas Plant for Food Waste',
    description: 'Set up a biogas plant near the cafeteria to convert organic waste into cooking gas and manure.',
    impact: 'high',
    estimatedSavings: 'Zero food waste to landfill',
    cost: '₹5,00,000',
    priority: 2,
    tags: ['biogas', 'circular economy', 'organic']
  },
  {
    id: 5,
    category: 'water',
    title: 'Rainwater Harvesting Upgrade',
    description: 'Expand rainwater harvesting capacity with underground storage tanks to meet 30% of non-potable water needs.',
    impact: 'high',
    estimatedSavings: '25% reduction in water bills',
    cost: '₹8,00,000',
    priority: 1,
    tags: ['rainwater', 'conservation', 'infrastructure']
  },
  {
    id: 6,
    category: 'water',
    title: 'Sensor-Based Irrigation',
    description: 'Deploy soil moisture sensors and automated drip irrigation for campus green areas to reduce water waste.',
    impact: 'medium',
    estimatedSavings: '35% irrigation water savings',
    cost: '₹1,20,000',
    priority: 2,
    tags: ['IoT', 'irrigation', 'gardens']
  },
  {
    id: 7,
    category: 'transport',
    title: 'EV Shuttle Fleet',
    description: 'Replace diesel campus buses with electric vehicles and install 10 charging stations.',
    impact: 'high',
    estimatedSavings: '80% transport emissions reduction',
    cost: '₹45,00,000',
    priority: 3,
    tags: ['EV', 'zero-emission', 'transport']
  },
  {
    id: 8,
    category: 'transport',
    title: 'Bicycle Sharing Program',
    description: 'Launch a campus bicycle sharing program with 100 bicycles and dedicated cycling lanes.',
    impact: 'medium',
    estimatedSavings: 'Reduce short trips by 40%',
    cost: '₹3,50,000',
    priority: 1,
    tags: ['cycling', 'health', 'zero-emission']
  }
];

router.get('/', auth, async (req, res) => {
  const { category } = req.query;
  let result = recommendations;
  if (category && category !== 'all') {
    result = recommendations.filter(r => r.category === category);
  }
  res.json(result);
});

module.exports = router;
