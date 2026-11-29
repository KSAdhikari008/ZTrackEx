import { body, param } from "express-validator";


export const BudgetValidator = [
    body('budget')
        .notEmpty().withMessage('Budget is required').bail()
        .isFloat({ gt: 0 }).withMessage('Budget must be greater than 0').bail()
        .customSanitizer(value => Math.round(Number(value) * 100) / 100)
]
