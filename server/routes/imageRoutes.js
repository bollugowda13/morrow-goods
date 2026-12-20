const express = require("express");
const multer = require("multer");
const Image = require("../models/Image");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 1024 * 1024,
    files: 1
  }
});

function detectType(buffer) {
  if (buffer.subarray(0, 8).equals(
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  )) {
    return "image/png";
  }

  if (buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) {
    return "image/jpeg";
  }

  if (
    buffer.subarray(0, 4).toString() === "RIFF" &&
    buffer.subarray(8, 12).toString() === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

// Upload image - Admin only
router.post("/", protect, adminOnly, upload.single("image"),
  async (req, res) => {
    const contentType = req.file && detectType(req.file.buffer);

    if (!contentType) {
      return res.status(400).json({
        message: "Upload a PNG, JPEG or WebP image"
      });
    }

    const image = await Image.create({
      data: req.file.buffer,
      contentType
    });

    res.status(201).json({
      message: "Image uploaded successfully",
      image: `/api/images/${image._id}`
    });
  }
);

// Display image - Public
router.get("/:id", async (req, res) => {
  const image = await Image.findById(req.params.id);

  if (!image) {
    return res.status(404).json({
      message: "Image not found"
    });
  }

  res.set("Content-Type", image.contentType);
  res.set("X-Content-Type-Options", "nosniff");
  res.send(image.data);
});

module.exports = router;