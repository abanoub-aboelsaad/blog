const mongoose = require("mongoose");
const url = process.env.MONGO_URI;
const mongoConnection = async () => {
  try {
    if (!url) {
      throw new Error("Missing MONGO_URI in environment");
    }
    await mongoose.connect(url, { useUnifiedTopology: true, useNewUrlParser: true });
    console.log("MongoDB Connected");
  } catch (error) {
    console.log("Error while connecting mongoDB", error.message);
    throw error;
  }
};
module.exports = mongoConnection;
