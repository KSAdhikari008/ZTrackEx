import { matchedData } from "express-validator";
import { Budget } from "../models/budget.model.js";

export const getMonthlyBudget  = async (req, res, next) => {
   
    try {
        
        const budget = await Budget.findOne({user: req.user.id, category: null}).select("limit category user _id").lean();

        if(!budget){
            return res.status(404).json({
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

        const result = await Budget.create({
            limit: monthlyBudget,
            user: userId
        })

        const budget = {
            limit: result.limit,
            category: result.category,
            user: result.user,
            _id: result._id,
        }

        res.status(201).json({
            message: "Budget created successfully",
            data: { budget }
        })

    } catch (error){
        if (error.code === 11000) {
            return res.status(409).json({
                message: "A monthly budget already exists",
                data: { budget: null }
            })
        }

        console.error("Set monthly budget error:", error);
        next(error);
    }
}

export const deleteMonthlyBudget = async (req, res, next) => {

    try {
        
        const result = await Budget.deleteOne({user: req.user.id, category: null}); 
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

        const updatedBudget = await Budget.findOneAndUpdate(
            {user: req.user.id, category: null},
            {limit: budget},
            {new: true, runValidators: true} // returns the updated document and runs schema validations
        ).select("limit category user _id");

        if(!updatedBudget){
            return res.status(404).json({
                message: "Budget not found",
                data: { budget: null }
            })
        }

        res.status(200).json({
            message: "updated budget",
            data: {budget: updatedBudget}
        })
    }catch(error){
        console.error("Update monthly budget error:", error);
        next(error);
    }

}

export const getCategoryBudget = async (req, res, next) => {

    const {category} = matchedData(req);

    try {
        const budget = await Budget.findOne({user: req.user.id, category}).select("limit category user _id").lean();

        if (!budget) {
            return res.status(404).json({
                message: `Budget for category ${category} not found`,
                data: { budget: null }
            })
        }

        res.status(200).json({
            message: `Budget for ${category} retrieved successfully`,
            data: { budget }
        })
    } catch (error) {
        console.error("Get category budget error:", error);
        next(error);
    }

}

export const setCategoryBudget = async (req, res, next) => {

    try{

        const {category, budget} = matchedData(req);
        
        const result = await Budget.create({
            user: req.user.id,
            limit: budget,
            category
        })

        const catBudget = {
            limit: result.limit,
            category: result.category,
            user: result.user,
            _id: result._id,
        }


        res.status(201).json({
            message: "Category budget created successfully",
            data: {budget: catBudget}
        })
    
    }catch(error){
        if(error.code === 11000){
            return res.status(409).json({
                message: "A budget for this category already exists",
                data: { budget: null }
            })
        }
        console.error("Set category budget error:", error);
        next(error);
    }

}

export const updateCategoryBudget = async (req, res, next) => {

    try {
        
        const {category, budget} = matchedData(req);

        const result = await Budget.findOneAndUpdate(
            {user: req.user.id, category},
            {limit: budget},
            {new: true, runValidators: true}
        ).select("limit category user _id");

        if (!result) {
            return res.status(404).json({
                message: `Budget for category ${category} not found`,
                data: { budget: null }
            })
        }

        res.status(200).json({
            message: `Budget for ${category} category updated successfully`,
            data: { budget: result }
        })

    } catch (error) {
        console.error("Update category budget error:", error);
        next(error);
    }

}

export const deleteCategoryBudget = async (req, res, next) => {

    try {
        
        const {category} = matchedData(req);
        
        const result = await Budget.deleteOne({user: req.user.id, category}); 

        if(result.deletedCount === 0){
            return res.status(404).json({
                message: `Budget for category ${category} not found`,
                data: { budget: null }
            })
        }

        res.status(200).json({
            message: `Budget for category ${category} deleted successfully`,
            data: { result }
        })

    } catch (error) {
        console.error("Delete category budget error:", error);
        next(error);
    }

}