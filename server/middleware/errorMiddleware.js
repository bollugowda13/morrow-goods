const errorHandler = (err, req, res, next) => {

  // Handle image upload errors
  if (err.name === "MulterError") {
    return res.status(400).json({
      message: "Invalid image upload. Maximum size is 1 MB."
    });
  }

  // Handle database validation errors
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({
      message: "Invalid request data"
    });
  }

  const status = err.status || 500;

  if (status >= 500) {
    console.error(err.message);
  }

  res.status(status).json({
    message: status >= 500 ? "Server error" : err.message
  });
};

module.exports = errorHandler;