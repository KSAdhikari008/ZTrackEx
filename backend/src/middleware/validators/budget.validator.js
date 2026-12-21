import { body } from "express-validator";
import { category } from "../../constants/category.js";
import { MAX_BUDGET } from "../../constants/budget.js";


export const BudgetValidator = [
    body('budget')
        .notEmpty().withMessage('Budget is required').bail()
        .isFloat({ min: 0, max: MAX_BUDGET }).withMessage(`Budget must be between 0 and ${MAX_BUDGET}`).bail()
        .customSanitizer(value => Math.round(Number(value) * 100) / 100)
]

export const CategoryValidator = [
    body('category')
        .isString().withMessage('Category must be a string').bail()
        .notEmpty().withMessage('Category is required').bail()
        .isIn(category).withMessage('Invalid category').bail()
]
