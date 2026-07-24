const mongoose = require('mongoose');

let isMock = false;

const dbConnect = async () => {
  const mongoUri = process.env.MONGODB_URI;
  
  if (!mongoUri) {
    console.log('\n======================================================');
    console.log('WARNING: MONGODB_URI environment variable is not defined.');
    console.log('CareSync is automatically falling back to high-fidelity');
    console.log('local JSON Database File (backend/data/db.json).');
    console.log('======================================================\n');
    isMock = true;
    return;
  }

  try {
    // Set a timeout for connection so it doesn't hang indefinitely if server is offline
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000
    });
    console.log('MongoDB database connected successfully.');
    isMock = false;
  } catch (error) {
    console.log('\n======================================================');
    console.log(`DATABASE CONNECTION ERROR: ${error.message}`);
    console.log('MongoDB could not connect. CareSync is automatically');
    console.log('falling back to local JSON Database (backend/data/db.json).');
    console.log('======================================================\n');
    isMock = true;
  }
};

module.exports = {
  dbConnect,
  isMock: () => isMock
};
