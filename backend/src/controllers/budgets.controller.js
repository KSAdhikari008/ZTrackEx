import { matchedData } from "express-validator";
import { Budget } from "../models/budget.model.js";

export const getMonthlyBudget  = async (req, res, next) => {
   
    try {
        
        const budget = await Budget.findOne({user: req.user.id}).select("limit category user _id").lean();

        if(!budget){
            res.status(404).json({
                message: "Budget not found",
                data: { budget: null }
            })
        }

        res.status(200).json({
            message: "Budget retrieved successfully",
            data: { budget }
        })
        
    } catch (error) {
        console.error("Get monthly budget error:", error); 
        next(error)       
    }
    
}

export  const setMonthlyBudget = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { budget: monthlyBudget } = matchedData(req);

        const budget = await Budget.create({
            limit: monthlyBudget,
            user: userId
        })

        if(!budget) {
            return res.status(400).json({
                message: "Failed to create budget",
                data: { budget: null }
            })
        }

        const result = {
            limit: budget.limit,
            category: budget.category,
            user: budget.user,
            _id: budget._id,
        }

        res.status(201).json({
            message: "Budget created successfully",
            data: { Budget: result }
        })

    } catch (error){
        console.error("Set monthly budget error:", error);
        next(error);
    }
}

export const deleteMonthlyBudget = async (req, res, next) => {

    try {
        
        const result = await Budget.deleteOne({user: req.user.id}); 
        // returns an object with the number of documents deleted, e.g., { acknowledged: true, deletedCount: 1 }

        if(result.deletedCount === 0){
            return res.status(404).json({
                message: "Budget not found",
                data: { budget: null }
            })
        }

        res.status(200).json({
            message: "Budget deleted successfully",
            data: { result }
        })

    } catch (error) {
        console.error("Delete monthly budget error:", error);
        next(error);
    }

}

export const updateMonthlyBudget = async (req, res, next) => {

    try{
        const {budget} = matchedData(req);

        const budgetExists = await Budget.findOne({user: req.user.id});

        if(!budgetExists){
            return res.status(404).json({
                message: "Budget not found",
                data: { budget: null }
            })
        }

        const updatedBudget = await Budget.findOneAndUpdate(
            {user: req.user.id},
            {limit: budget},
            {new: true, runValidators: true} // returns the updated document and runs schema validations
        ).select("limit category user _id");

        res.status(201).json({
            message: "updated budget",
            data: {budget: updatedBudget}
        })
    }catch(error){
        console.error("Update monthly budget error:", error);
        next(error);
    }

}

