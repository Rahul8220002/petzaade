import mongoose from "mongoose";
import dotenv from "dotenv";
import { createClient } from 'redis';
dotenv.config();

export const client = createClient({
  username: process.env.REDIS_NAME,
  password: process.env.REDIS_PASSWORD,
  socket: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,

  }
});

client.on('error', (err) => console.error('❌ Redis Client Error:', err));
client.on('connect', () => console.log('⚡ Redis connecting...'));


export const redisConnection = async () => {
  await client.connect();
  console.log("Redis Connected");
};


const mongodbConnection = async (req, res) => {
  try {
    console.log(process.env.MONGO_URL)
    const mongo = await mongoose.connect(process.env.MONGO_URL);
    console.log("Database connected successfully", mongo.connection.host);
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1)
  }
};
export { mongodbConnection };
