const errorHandler = (err, req, res, next) => {
  console.error(err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate record already exists';
  }

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Database validation failed';
  }

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid record ID';
  }

  if (statusCode >= 500) {
    message = 'Internal server error';
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

export default errorHandler;
