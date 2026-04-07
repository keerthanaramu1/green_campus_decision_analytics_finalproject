/**
 * Seed script — populates demo data into MongoDB
 * Run: node server/seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Energy = require('./models/Energy');
const Waste = require('./models/Waste');
const Water = require('./models/Water');
const Transport = require('./models/Transport');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/green_campus';

const rand = (min, max) => Math.round(Math.random() * (max - min) + min);

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Energy.deleteMany({}),
    Waste.deleteMany({}),
    Water.deleteMany({}),
    Transport.deleteMany({})
  ]);
  console.log('🗑  Cleared existing data');

  // Create admin user
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash('admin123', salt);
  const admin = await User.create({
    name: 'Campus Admin',
    email: 'admin@campus.edu',
    password: hash,
    role: 'admin',
    department: 'Facilities Management'
  });
  console.log('👤 Created admin user: admin@campus.edu / admin123');

  const year = new Date().getFullYear();
  const buildings = ['Main Block', 'Science Block', 'Library', 'Hostel A', 'Hostel B', 'Admin Block'];

  // Energy records (12 months)
  const energyDocs = [];
  for (let month = 1; month <= 12; month++) {
    for (const building of buildings.slice(0, 3)) {
      const consumption = rand(800, 2500);
      const solar = rand(100, Math.round(consumption * 0.35));
      energyDocs.push({
        building,
        consumption,
        solarGeneration: solar,
        renewablePercentage: Math.round((solar / consumption) * 100),
        carbonEmissions: Math.round(consumption * 0.82),
        cost: Math.round(consumption * 7.5),
        month, year,
        recordedBy: admin._id
      });
    }
  }
  await Energy.insertMany(energyDocs);
  console.log(`⚡ Seeded ${energyDocs.length} energy records`);

  // Waste records
  const wasteCategories = ['organic', 'recyclable', 'hazardous', 'general'];
  const wasteLocations = ['Cafeteria', 'Academic Block', 'Hostel Zone', 'Laboratories'];
  const wasteDocs = [];
  for (let month = 1; month <= 12; month++) {
    for (const cat of wasteCategories) {
      const qty = rand(50, 200);
      const recycled = cat === 'recyclable' ? rand(30, Math.round(qty * 0.8)) : rand(0, 20);
      const composted = cat === 'organic' ? rand(20, Math.round(qty * 0.6)) : 0;
      wasteDocs.push({
        category: cat,
        quantity: qty,
        recycled,
        composted,
        landfill: qty - recycled - composted,
        location: wasteLocations[Math.floor(Math.random() * wasteLocations.length)],
        month, year,
        recordedBy: admin._id
      });
    }
  }
  await Waste.insertMany(wasteDocs);
  console.log(`♻  Seeded ${wasteDocs.length} waste records`);

  // Water records
  const waterLocations = ['Main Campus', 'Hostels', 'Sports Complex', 'Gardens'];
  const waterDocs = [];
  for (let month = 1; month <= 12; month++) {
    for (const loc of waterLocations) {
      const consumption = rand(8000, 25000);
      const recycled = rand(500, Math.round(consumption * 0.2));
      const rainwater = month >= 6 && month <= 9 ? rand(500, 3000) : rand(0, 300);
      waterDocs.push({
        location: loc,
        consumption,
        recycled,
        rainwaterHarvested: rainwater,
        leakageDetected: Math.random() < 0.08,
        month, year,
        recordedBy: admin._id
      });
    }
  }
  await Water.insertMany(waterDocs);
  console.log(`💧 Seeded ${waterDocs.length} water records`);

  // Transport records
  const transportTypes = ['bus', 'cycle', 'ev', 'carpool', 'walk', 'private'];
  const emissionFactors = { bus: 0.05, cycle: 0, ev: 0.02, carpool: 0.06, walk: 0, private: 0.21 };
  const transportDocs = [];
  for (let month = 1; month <= 12; month++) {
    for (const type of transportTypes) {
      const trips = rand(50, 500);
      const distance = rand(200, 2000);
      transportDocs.push({
        type,
        trips,
        distance,
        carbonEmissions: Math.round(distance * emissionFactors[type]),
        passengers: type === 'bus' ? rand(20, 40) : type === 'carpool' ? rand(2, 4) : 1,
        month, year,
        recordedBy: admin._id
      });
    }
  }
  await Transport.insertMany(transportDocs);
  console.log(`🚌 Seeded ${transportDocs.length} transport records`);

  console.log('\n✅ Database seeded successfully!');
  console.log('📧 Login: admin@campus.edu');
  console.log('🔑 Password: admin123\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
