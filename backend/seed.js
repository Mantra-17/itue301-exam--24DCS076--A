// Run with: npm run seed
// Adds sample hubs and one delivery agent. Safe to run again: it clears hubs and the seeded agent first.
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const hubs = [
  { name: 'Anand Central Hub', city: 'Anand', pincode: '388001', isOperational: true },
  { name: 'Ahmedabad Main Hub', city: 'Ahmedabad', pincode: '380009', isOperational: true },
  { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390007', isOperational: true },
  { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: false },
];

const AGENT_EMAIL = 'agent@swiftparcel.in';

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  await Hub.deleteMany({});
  await Hub.insertMany(hubs);
  console.log(`Inserted ${hubs.length} hubs`);

  // The register API always creates customers, so the agent account is created here directly
  await Customer.deleteOne({ email: AGENT_EMAIL });
  await Customer.create({
    name: 'Ravi Agent',
    email: AGENT_EMAIL,
    phone: '9876543210',
    password: await bcrypt.hash('agent123', 10),
    role: 'agent',
  });
  console.log(`Created agent: ${AGENT_EMAIL} / agent123`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
