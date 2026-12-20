require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("../models/Product");
const Image = require("../models/Image");

const products = [
  ["Terra Plant Pot", "Home", 24.99, 18, "home-decoration/plant-pot"],
  ["Lumen Table Lamp", "Home", 79.99, 4, "home-decoration/table-lamp"],
  ["Evergreen Decor Plant", "Home", 29.99, 12, "home-decoration/house-showpiece-plant"],
  ["Keepsake Photo Frame", "Home", 34.99, 5, "home-decoration/family-tree-photo-frame"],
  ["Bamboo Spatula", "Kitchen", 12.99, 25, "kitchen-accessories/bamboo-spatula"],
  ["Everyday Cup", "Kitchen", 19.99, 20, "kitchen-accessories/black-aluminium-cup"],
  ["Essential Chopping Board", "Kitchen", 29.99, 15, "kitchen-accessories/chopping-board"],
  ["Daily Lunch Box", "Kitchen", 24.99, 10, "kitchen-accessories/lunch-box"],
  ["Kitchen Whisk", "Kitchen", 14.99, 30, "kitchen-accessories/black-whisk"],
  ["Sunday Serving Tray", "Kitchen", 39.99, 3, "kitchen-accessories/tray"],
  ["Wooden Rolling Pin", "Kitchen", 19.99, 8, "kitchen-accessories/wooden-rolling-pin"]
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "morrowGoods"
    });

    for (const [name, category, price, stock, path] of products) {
      const exists = await Product.findOne({ name });

      if (exists) continue;

      try {
        const response = await fetch(
          `https://cdn.dummyjson.com/product-images/${path}/thumbnail.webp`,
          { signal: AbortSignal.timeout(15000) }
        );

        if (!response.ok) {
          throw new Error("Image download failed");
        }

        const buffer = Buffer.from(await response.arrayBuffer());

        if (
          buffer.length > 1024 * 1024 ||
          buffer.subarray(0, 4).toString() !== "RIFF" ||
          buffer.subarray(8, 12).toString() !== "WEBP"
        ) {
          throw new Error("Invalid image");
        }

        const image = await Image.create({
          data: buffer,
          contentType: "image/webp"
        });

        await Product.create({
          name,
          category,
          price,
          stock,
          description: `A thoughtfully selected ${name.toLowerCase()} for everyday use.`,
          image: `/api/images/${image._id}`
        });

        console.log("Added:", name);

      } catch (error) {
        console.log("Skipped:", name, error.message);
      }
    }

    console.log("Product seeding completed");

  } finally {
    await mongoose.disconnect();
  }
}

seedProducts().catch(error => console.error(error.message));