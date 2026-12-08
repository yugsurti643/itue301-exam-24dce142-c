require('dotenv').config();
const connectDB = require('../config/db');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const bcrypt = require('bcrypt');

async function seed() {
  await connectDB();
  await Hub.deleteMany({});
  await Customer.deleteMany({ role: 'agent' });
  const existingAgent = await Customer.findOne({ email: 'agent@swiftparcel.local' });
  if (!existingAgent) {
    await Customer.create({
      name: 'SwiftParcel Agent',
      email: 'agent@swiftparcel.local',
      password: await bcrypt.hash('Agent@1234', 10),
      phone: '9712055222',
      role: 'agent'
    });
  }
  await Hub.insertMany([
    { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Surat Express Hub', city: 'Surat', pincode: '395003', isOperational: true },
    { name: 'Rajkot Transit Hub', city: 'Rajkot', pincode: '360001', isOperational: false }
  ]);
  console.log('Seeded 3 hubs and agent@swiftparcel.local.');
  process.exit(0);
}

seed().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
