const { MongoClient } = require('mongodb');

const uri = "mongodb+srv://talentos:Agnik28@cluster0.hu417.mongodb.net/?appName=Cluster0";

async function run() {
  console.log("Testing MongoDB connection via NodeJS...");
  const client = new MongoClient(uri);
  try {
    await client.connect();
    await client.db("talentos").command({ ping: 1 });
    console.log("Connection successful!");
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await client.close();
  }
}

run();
