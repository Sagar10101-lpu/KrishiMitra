function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  console.error('[API Error]', err);
  if (err.name === 'ValidationError') {
    const firstMsg = Object.values(err.errors).map((e) => e.message)[0];
    return res.status(400).json({ message: firstMsg || 'Validation failed' });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'record';
    return res.status(409).json({ message: `Duplicate value for ${field}` });
  }
  const status = err.statusCode || 500;
  res.status(status).json({
    message: err.message || 'Internal server error',
  });
}

module.exports = { notFoundHandler, errorHandler };
