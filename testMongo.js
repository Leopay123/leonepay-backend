// testMongo.js
const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGO_URI; // reads connection string from .env
const client = new MongoClient(uri);

async function testConnection() {
  try {
    await client.connect();
    const db = client.db("leonepay"); // connect only to your database
    console.log("✅ Connected successfully to leonepay database!");

    // Optional: show collection names
    const collections = await db.collections();
    console.log("Collections in leonepay:");
    collections.forEach(c => console.log(` - ${c.collectionName}`));

  } catch (err) {
    console.error("❌ Connection failed:", err);
  } finally {
    await client.close();
  }
}

testConnection();
