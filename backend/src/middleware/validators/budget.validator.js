import { body } from "express-validator";


export const BudgetValidator = [
    body('budget')
        .notEmpty().withMessage('Budget is required').bail()
        .isFloat({ gte: 0 }).withMessage('Budget must be greater than or equal to 0').bail()
        .customSanitizer(value => Math.round(Number(value) * 100) / 100)
]
