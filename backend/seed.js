// Run with: npm run seed
// Adds sample hubs plus one agent and one admin account.
// Safe to run again: records are matched by name/email and updated, so hub _ids (used by parcels) never change.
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

// The register API always creates customers, so staff accounts are created here directly
const staff = [
  { name: 'Ravi Agent', email: 'agent@swiftparcel.in', phone: '9876543210', password: 'agent123', role: 'agent' },
  { name: 'Priya Admin', email: 'admin@swiftparcel.in', phone: '9876500000', password: 'admin123', role: 'admin' },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  // upsert: update the hub if it exists, insert it if it does not
  for (const hub of hubs) {
    await Hub.findOneAndUpdate({ name: hub.name }, hub, { upsert: true, runValidators: true });
  }
  console.log(`Seeded ${hubs.length} hubs (Surat Hub is not operational)`);

  for (const user of staff) {
    const hashed = await bcrypt.hash(user.password, 10);
    await Customer.findOneAndUpdate(
      { email: user.email },
      { ...user, password: hashed },
      { upsert: true, runValidators: true }
    );
    console.log(`Seeded ${user.role}: ${user.email} / ${user.password}`);
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
