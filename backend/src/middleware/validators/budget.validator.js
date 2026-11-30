import { body } from "express-validator";
import { category } from "../../constants/category.js";


export const BudgetValidator = [
    body('budget')
        .notEmpty().withMessage('Budget is required').bail()
        .isFloat({ gte: 0 }).withMessage('Budget must be greater than or equal to 0').bail()
        .customSanitizer(value => Math.round(Number(value) * 100) / 100)
]

export const CategoryValidator = [
    body('category')
        .isString().withMessage('Category must be a string').bail()
        .notEmpty().withMessage('Category is required').bail()
        .isIn(category).withMessage('Invalid category').bail()
]
