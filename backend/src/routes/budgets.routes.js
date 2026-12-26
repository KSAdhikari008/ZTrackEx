import express from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { getMonthlyBudget, setMonthlyBudget, deleteMonthlyBudget, updateMonthlyBudget, getCategoryBudget, setCategoryBudget, deleteCategoryBudget, updateCategoryBudget } from "../controllers/budgets.controller.js";
import { BudgetValidator, CategoryValidator } from "../middleware/validators/budget.validator.js";

const router = express.Router();

// Monthly budget routes
router.get("/",authenticate, getMonthlyBudget);
router.post("/",authenticate , BudgetValidator, validate, setMonthlyBudget);
router.delete("/",authenticate, deleteMonthlyBudget);
router.patch("/",authenticate, BudgetValidator, validate, updateMonthlyBudget);

// Category budget routes
router.get("/category",authenticate, getCategoryBudget);
router.post("/category",authenticate , CategoryValidator, BudgetValidator, validate, setCategoryBudget);
router.delete("/category",authenticate, CategoryValidator, validate,  deleteCategoryBudget);
router.patch("/category",authenticate, CategoryValidator,BudgetValidator, validate, updateCategoryBudget);


export default router;
