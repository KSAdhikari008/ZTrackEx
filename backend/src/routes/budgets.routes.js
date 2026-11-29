import express from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { getMonthlyBudget, setMonthlyBudget, deleteMonthlyBudget, updateMonthlyBudget } from "../controllers/budgets.controller.js";
import { BudgetValidator } from "../middleware/validators/budget.validator.js";

const router = express.Router();

router.get("/",authenticate, getMonthlyBudget);
router.post("/",authenticate , BudgetValidator, validate, setMonthlyBudget);
router.delete("/",authenticate, deleteMonthlyBudget);
router.patch("/",authenticate, BudgetValidator, validate, updateMonthlyBudget);

export default router;
