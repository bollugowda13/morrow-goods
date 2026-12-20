require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "morrowGoods"
    });

    const email = process.env.DEMO_ADMIN_EMAIL;
    const password = process.env.DEMO_ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error("Admin credentials are missing");
    }

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      console.log("Account already exists");
      return;
    }

    await User.create({
      name: "Morrow Admin",
      email,
      password: await bcrypt.hash(password, 12),
      role: "admin"
    });

    console.log("Admin created successfully");

  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();