const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const TAX_RATE = 0.13; // Demo store tax rate

// Place an order - Customer only
router.post("/", protect, async (req, res) => {
  if (req.user.role !== "customer") {
    return res.status(403).json({
      message: "Customer access required"
    });
  }

  const { items, shippingAddress } = req.body;

  if (
    !Array.isArray(items) ||
    items.length === 0 ||
    items.length > 50 ||
    !shippingAddress ||
    !["name", "address", "city", "postalCode"].every(
      field =>
        typeof shippingAddress[field] === "string" &&
        shippingAddress[field].trim()
    )
  ) {
    return res.status(400).json({
      message: "Cart items and shipping address are required"
    });
  }

  for (const item of items) {
    if (
      !item ||
      !mongoose.isValidObjectId(item.product) ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 99
    ) {
      return res.status(400).json({
        message: "Invalid cart item"
      });
    }
  }

  const uniqueIds = new Set(
    items.map(item => String(item.product).toLowerCase())
  );

  if (uniqueIds.size !== items.length) {
    return res.status(400).json({
      message: "Duplicate cart items"
    });
  }

  const session = await mongoose.startSession();

  try {
    let order;

    await session.withTransaction(async () => {
      const orderItems = [];
      let subtotalCents = 0;

      for (const item of items) {
        const product = await Product.findOneAndUpdate(
          {
            _id: item.product,
            isActive: true,
            stock: { $gte: item.quantity }
          },
          {
            $inc: { stock: -item.quantity }
          },
          {
            new: true,
            session
          }
        );

        if (!product) {
          const error = new Error(
            "Product unavailable or insufficient stock"
          );

          error.status = 409;
          throw error;
        }

        const priceCents = Math.round(product.price * 100);

        subtotalCents += priceCents * item.quantity;

        orderItems.push({
          product: product._id,
          name: product.name,
          image: product.image,
          priceCents,
          quantity: item.quantity
        });
      }

      const taxCents = Math.round(subtotalCents * TAX_RATE);
      const totalCents = subtotalCents + taxCents;

      [order] = await Order.create(
        [{
          user: req.user._id,
          items: orderItems,
          shippingAddress,
          subtotalCents,
          taxCents,
          totalCents,
          paymentMethod: "Mock Payment",
          status: "Placed"
        }],
        { session }
      );
    });

    res.status(201).json({
      message: "Order placed successfully",
      order
    });

  } finally {
    await session.endSession();
  }
});

// Customer order history
router.get("/my-orders", protect, async (req, res) => {
  if (req.user.role !== "customer") {
    return res.status(403).json({
      message: "Customer access required"
    });
  }

  const orders = await Order.find({
    user: req.user._id
  }).sort({ createdAt: -1 });

  res.json(orders);
});

module.exports = router;