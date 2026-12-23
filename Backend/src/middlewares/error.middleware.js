// Central error handler so controllers don't need try/catch everywhere
function errorHandler(err, req, res, next) {
  // Multer errors (e.g. file too large)
  if (err.name === "MulterError") {
    return res.status(400).json({ message: err.message });
  }

  // Invalid Mongo ObjectId in the URL
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid id." });
  }

  // Duplicate key (username/email already taken)
  if (err.code === 11000) {
    return res
      .status(400)
      .json({
        message: "Account already exists with this email address or username",
      });
  }

  console.error(err);
  res
    .status(err.status || 500)
    .json({ message: err.status ? err.message : "Something went wrong." });
}

module.exports = errorHandler;
