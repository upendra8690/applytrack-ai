import mongoose from 'mongoose';

// Opens the MongoDB connection. Errors are rewritten so they never include the connection string,
// because that string contains the database password.
export async function connectDatabase(uri, { serverSelectionTimeoutMS = 10000 } = {}) {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS });
  } catch (error) {
    const reason = error.name === 'MongooseServerSelectionError' ? 'could not reach the server' : 'connection failed';
    throw new Error(`MongoDB ${reason}. Check MONGODB_URI, your network and the Atlas IP access list.`, { cause: error });
  }
}

// readyState 1 means "connected".
export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
