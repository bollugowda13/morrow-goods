const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true
        },
        name: String,
        image: String,
        priceCents: Number,
        quantity: Number
      }
    ],

    shippingAddress: {
      name: String,
      address: String,
      city: String,
      postalCode: String
    },

    subtotalCents: {
      type: Number,
      required: true
    },

    taxCents: {
      type: Number,
      required: true
    },

    totalCents: {
      type: Number,
      required: true
    },

    paymentMethod: {
      type: String,
      default: "Mock Payment"
    },

    status: {
      type: String,
      enum: ["Placed", "Shipped", "Delivered", "Cancelled"],
      default: "Placed"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Order", orderSchema);