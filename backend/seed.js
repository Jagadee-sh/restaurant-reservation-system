require('dotenv').config();
const mongoose = require('mongoose');
const Table = require('./models/Table');
const User = require('./models/User');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Table.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing data');

    // Create tables with different capacities
    const tables = [
      { tableNumber: 1, capacity: 2 },
      { tableNumber: 2, capacity: 2 },
      { tableNumber: 3, capacity: 4 },
      { tableNumber: 4, capacity: 4 },
      { tableNumber: 5, capacity: 6 },
      { tableNumber: 6, capacity: 6 },
      { tableNumber: 7, capacity: 8 },
      { tableNumber: 8, capacity: 8 },
    ];

    await Table.insertMany(tables);
    console.log('Created tables');

    // Create admin user
    const admin = new User({
      username: 'admin',
      email: 'admin@restaurant.com',
      password: 'admin123',
      role: 'admin'
    });
    await admin.save();
    console.log('Created admin user');

    // Create test customer user
    const customer = new User({
      username: 'customer',
      email: 'customer@restaurant.com',
      password: 'customer123',
      role: 'customer'
    });
    await customer.save();
    console.log('Created customer user');

    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
