require('dotenv').config();
const connectDB = require('../config/db');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');

async function seed() {
  await connectDB();
  await Hub.deleteMany({});
  await Customer.deleteMany({ role: 'agent' });
  await Hub.insertMany([
    { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Surat Express Hub', city: 'Surat', pincode: '395003', isOperational: true },
    { name: 'Rajkot Transit Hub', city: 'Rajkot', pincode: '360001', isOperational: false }
  ]);
  console.log('Seeded 3 hubs.');
  process.exit(0);
}

seed().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
