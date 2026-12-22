const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";

export const validateOrigin = (req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
        return next();
    }

    const origin = req.headers.origin;

    if (origin && origin !== allowedOrigin) {
        return res.status(403).json({
            success: false,
            message: "Request origin is not allowed."
        });
    }

    next();
};