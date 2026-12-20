const express = require("express");
const Product = require("../models/Product");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

function validateProduct(body) {
  const { name, description, category, price, stock, image = "" } = body;

  if (
    typeof name !== "string" || !name.trim() ||
    typeof description !== "string" || !description.trim() ||
    typeof category !== "string" || !category.trim() ||
    typeof price !== "number" || !Number.isFinite(price) ||
    price <= 0 ||
    !Number.isInteger(stock) || stock < 0 ||
    typeof image !== "string"
  ) {
    const error = new Error("Invalid product details");
    error.status = 400;
    throw error;
  }

  return { name, description, category, price, stock, image };
}

// Browse products with filters and pagination
router.get("/", async (req, res) => {
  const {
    search = "",
    category = "",
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    limit = 8
  } = req.query;

  const currentPage = Number(page);
  const pageSize = Number(limit);

  if (
    typeof search !== "string" ||
    search.length > 100 ||
    typeof category !== "string" ||
    !Number.isInteger(currentPage) ||
    currentPage < 1 ||
    currentPage > 10000 ||
    !Number.isInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > 50
  ) {
    return res.status(400).json({
      message: "Invalid search or pagination values"
    });
  }

  const filter = { isActive: true };

  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    filter.$or = [
      { name: regex },
      { description: regex }
    ];
  }

  if (category) {
    filter.category = category;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    const min = minPrice === undefined ? 0 : Number(minPrice);
    const max = maxPrice === undefined ? 1000000 : Number(maxPrice);

    if (!Number.isFinite(min) || !Number.isFinite(max) ||
        min < 0 || max < min) {
      return res.status(400).json({
        message: "Invalid price range"
      });
    }

    filter.price = { $gte: min, $lte: max };
  }

  const sortOptions = {
    newest: { createdAt: -1, _id: -1 },
    price_asc: { price: 1, _id: 1 },
    price_desc: { price: -1, _id: 1 },
    name: { name: 1, _id: 1 }
  };

  const sorting = sortOptions[sort];

  if (!Object.hasOwn(sortOptions, sort)) {
    return res.status(400).json({
      message: "Invalid sorting option"
    });
  }

  const total = await Product.countDocuments(filter);

  const products = await Product.find(filter)
    .sort(sorting)
    .skip((currentPage - 1) * pageSize)
    .limit(pageSize);

  res.json({
    products,
    total,
    page: currentPage,
    totalPages: Math.ceil(total / pageSize)
  });
});

// Get available categories
router.get("/categories", async (req, res) => {
  const categories = await Product.distinct("category", {
    isActive: true
  });

  res.json({ categories });
});

// Get a single product - Public
router.get("/:id", async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.id,
    isActive: true
  });

  if (!product) {
    return res.status(404).json({
      message: "Product not found"
    });
  }

  res.json(product);
});

// Add product - Admin only
router.post("/", protect, adminOnly, async (req, res) => {
  const product = await Product.create(validateProduct(req.body));

  res.status(201).json({
    message: "Product created successfully",
    product
  });
});

// Edit product - Admin only
router.put("/:id", protect, adminOnly, async (req, res) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, isActive: true },
    { $set: validateProduct(req.body) },
    { new: true, runValidators: true }
  );

  if (!product) {
    return res.status(404).json({
      message: "Product not found"
    });
  }

  res.json({
    message: "Product updated successfully",
    product
  });
});

// Delete product - Admin only
router.delete("/:id", protect, adminOnly, async (req, res) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, isActive: true },
    { isActive: false }
  );

  if (!product) {
    return res.status(404).json({
      message: "Product not found"
    });
  }

  res.json({
    message: "Product deleted successfully"
  });
});

module.exports = router;