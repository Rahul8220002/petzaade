const validateMiddleware = (validationSchema) => async (req, res, next) => {
    try {
        const parsedBody = req.body || {}

        const { error } = validationSchema.validate(parsedBody, {
            abortEarly: false,
            allowUnknown: false,
            presence: "required"
        });

        if (error) {
            const errors = error.details.map((detail) => ({
                message: detail.message.replace(/"/g, ""),
                path: detail.path.join("."),
            }));

            return res.status(400).json({
                success: false,
                message: errors,
            });
        }

        req.validatedBody = parsedBody;
        next();
    } catch (err) {
        return res.status(400).json({
            success: false,
            message: "Invalid request format",
        });
    }
};

export { validateMiddleware };
