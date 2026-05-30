export const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  if (err.code === '23505') {
    statusCode = 400;
    message = 'Duplicate field value entered';
  }

  if (err.code === '23503') {
    statusCode = 400;
    message = 'Referenced resource does not exist';
  }

  res.status(statusCode).json({
    message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};
