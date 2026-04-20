// Basic Production Error Logging Middleware

const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
};

const errorHandler = (err, req, res, next) => {
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    let message = err.message;

    // Log to console in development, would log to service (Sentry, Winston, Datadog) in production
    if (process.env.NODE_ENV !== 'test') {
        console.error(`[ERROR] ${new Date().toISOString()} - ${req.method} ${req.url} - ${message}`);
        if (process.env.NODE_ENV === 'development') {
            console.error(err.stack);
        }
    }

    // specific mongoose errors
    if (err.name === 'CastError' && err.kind === 'ObjectId') {
        statusCode = 404;
        message = 'Resource not found';
    }

    res.status(statusCode).json({
        message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
};

export { notFound, errorHandler };
