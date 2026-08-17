export function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error);
}

export function errorHandler(error, req, res, next) {
  if (error.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "Image must be smaller than 3 MB." });
  }

  if (error.message === "Only JPG, PNG, and WEBP images are allowed.") {
    return res.status(400).json({ message: error.message });
  }

  const statusCode = error.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  res.status(statusCode).json({
    message: error.message || "Server error",
    stack: process.env.NODE_ENV === "production" ? undefined : error.stack
  });
}
