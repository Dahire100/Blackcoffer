import mongoose from 'mongoose';
import Data from '../models/Data';
import fs from 'fs';
import path from 'path';

export const connectDB = async () => {
  if (mongoose.connections[0].readyState) {
    return;
  }

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
  }

  try {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB Atlas successfully.');

    // Check if data is already seeded in the cloud database
    const count = await Data.countDocuments();
    if (count === 0) {
      console.log('Database is empty. Seeding data from jsondata.json to MongoDB Atlas...');
      try {
        // Look for jsondata.json in the project root first, then one level up
        let dataPath = path.join(process.cwd(), 'jsondata.json');
        if (!fs.existsSync(dataPath)) {
          dataPath = path.join(process.cwd(), '..', 'jsondata.json');
        }
        
        const rawData = fs.readFileSync(dataPath, 'utf-8');
        const jsonData = JSON.parse(rawData);
        
        await Data.insertMany(jsonData);
        console.log('Data seeded successfully to MongoDB Atlas.');
      } catch (error) {
        console.error('Error seeding data:', error);
      }
    } else {
      console.log(`Database already contains ${count} records. No seeding required.`);
    }
  } catch (error) {
    console.error('MongoDB connection error:', error);
  }
};
