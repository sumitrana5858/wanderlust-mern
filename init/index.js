require("dotenv").config();
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = process.env.ATLASDB_URL;

async function main() {
  try {
    // DB connect
    await mongoose.connect(MONGO_URL);
    console.log("connected to DB");

    // purana data delete
    await Listing.deleteMany({});

    // owner add + data prepare
    const newData = initData.data.map((obj) => ({
      ...obj,
      owner: new mongoose.Types.ObjectId("692bf0632ee27dfbcb550305"),
    }));

    // data insert
    await Listing.insertMany(newData);
    console.log("data was initialized");

    // connection close
    mongoose.connection.close();
  } catch (err) {
    console.log("ERROR 👇");
    console.log(err);
  }
}

main();
