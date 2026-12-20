const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all admin routes
router.use(protect, adminOnly);

// View all customer orders
router.get("/orders", async (req, res) => {
  const orders = await Order.find()
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  res.json(orders);
});

// Update order status
router.patch("/orders/:id/status", async (req, res) => {
  const { status } = req.body;

  const allowedStatuses = [
    "Placed",
    "Shipped",
    "Delivered",
    "Cancelled"
  ];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: "Invalid order status"
    });
  }

  const transitions = {
    Placed: ["Shipped", "Cancelled"],
    Shipped: ["Delivered", "Cancelled"],
    Delivered: [],
    Cancelled: []
  };

  const session = await mongoose.startSession();

  try {
    let updatedOrder;

    await session.withTransaction(async () => {
      const order = await Order.findById(req.params.id)
        .session(session);

      if (!order) {
        const error = new Error("Order not found");
        error.status = 404;
        throw error;
      }

      if (order.status === status) {
        updatedOrder = order;
        return;
      }

      if (!transitions[order.status].includes(status)) {
        const error = new Error("Invalid status transition");
        error.status = 409;
        throw error;
      }

      // Restore product stock if cancelled
      if (status === "Cancelled") {
        for (const item of order.items) {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session }
          );
        }
      }

      order.status = status;
      updatedOrder = await order.save({ session });
    });

    res.json({
      message: "Order status updated successfully",
      order: updatedOrder
    });

  } finally {
    await session.endSession();
  }
});

// Dashboard statistics
router.get("/dashboard", async (req, res) => {
  const orders = await Order.find();

  const totalSalesCents = orders
    .filter(order => order.status !== "Cancelled")
    .reduce((sum, order) => sum + order.totalCents, 0);

  const ordersByStatus = {
    Placed: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0
  };

  orders.forEach(order => {
    ordersByStatus[order.status]++;
  });

  const lowStockProducts = await Product.find({
    isActive: true,
    stock: { $lte: 5 }
  }).sort({ stock: 1 });

  const totalProducts = await Product.countDocuments({
    isActive: true
  });

  res.json({
    totalSalesCents,
    totalOrders: orders.length,
    totalProducts,
    ordersByStatus,
    lowStockProducts
  });
});

module.exports = router;