import {body ,validationResult} from "express-validator";


function validate(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const firstError = errors.array()[0].msg;
        return res.status(400).json({
            message: firstError,
            success: false,
            err: "Validation Error"
        });
    }
    next();
}


export const registerValidator = [
    body('username')
    .trim()
    .notEmpty()
    .withMessage("Username is required")
    .isLength({min:3})
    .withMessage("Username must be at least 3 characters long")
    .isLength({max:30})
    .withMessage("Username must be at most 30 characters long")
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage("Username can only contain letters, numbers, and underscores"),

    body('email')
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email address"),

    body('password')
        .trim()
        .notEmpty()
        .withMessage("Password is required")
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters long")
        .matches(/^(?=.*[A-Z])/)
        .withMessage("Password must contain at least one uppercase letter"),

    validate
];


export const loginValidator = [
    body('email')
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email address"),

    body('password')
    .trim()
    .notEmpty()
    .withMessage("Password is required"),

    validate
];