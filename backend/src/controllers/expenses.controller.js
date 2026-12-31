import { matchedData, Result } from "express-validator";
import { Expense } from "../models/expense.model.js";
import mongoose from "mongoose";

export const getAllExpenses = async (req, res, next) => {
    try {
          
        const {id} = req.user;
        const {page = 1, limit = 10, date} = matchedData(req, { locations: ["query"] });
        const skip = (page - 1) * limit;
        
        const filter = {user: id};

        if(date){
            const start = date; 
            const end = new Date(date);
            end.setUTCDate(end.getUTCDate() + 1);
            filter.date = {
                $gte: start,
                $lt: end
            }
        }

        const expenses = await Expense.find(filter)
            .sort({ date: -1, _id: -1 }) // Sort by date descending, then by _id descending for consistent ordering
            .skip(skip)
            .limit(limit)
            .select('title amount category date');
                
        const formattedExpenses = expenses.map((ex) => ({
          _id: ex._id,
          title: ex.title,
          amount: ex.amount / 100,
          category: ex.category,
          date: ex.date,
        }));

        const totalExpenses = await Expense.countDocuments(filter);

        res.status(200).json({
          message: "Expenses retrieved successfully",
          data: { totalExpenses, expenses: formattedExpenses },
        });

    } catch (err) {

        console.error("Get all expenses error:", err);
        next(err)
        
    }
}

export const getMonthlyExpenses = async (req, res, next) => {
     try{

        const {page = 1, limit = 10} = matchedData(req);
        const skip = (page-1)*limit;
        //NOTE add month/date param to get exp of any month not just current month.
        const now = new Date();
        const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
        const startOfNextMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
        const query = {
          user: req.user.id,
          date: { $gte: startOfMonth, $lt: startOfNextMonth },
        };

        const expenses = await Expense.find(query)
            .sort({date: -1, _id: -1})
            .skip(skip)
            .limit(limit)
            .select("title amount category date");

        const totalExpenses = await Expense.countDocuments(query);

        res.status(200).json({
            message: " Monthly expenses retrieved successfully",
            data: {
                totalExpenses,
                expenses: expenses.map(expense => ({
                    title: expense.title,
                    amount: expense.amount/100,
                    date: expense.date,
                    category: expense.category,
                    expenseId: expense._id
                }))
            }
        })
        
     } catch (err){

        console.error(" Get monthly expenses error:", err);
        next(err);
     }
}

export const getMonthlyTotal = async (req, res, next) => {

    try {
        
        const now = new Date();
        const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
        const startOfNextMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
        const query = {
            user: new mongoose.Types.ObjectId(req.user.id),
            date: { $gte: startOfMonth, $lt: startOfNextMonth },
            amount: { $gt: 0 },
        };
        
        const result = await Expense.aggregate([
            {
                $match: query
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$amount" }
                }
            }
        ]);
        
        res.status(200).json({
          message: "Monthly total expenses retrieved successfully",
          data: {
            totalExpenses: (result[0]?.total || 0) / 100
          }
        });

    } catch (err) {
        console.error("Get monthly total expense error:", err);
        next(err)
    }
    
}

export const getMonthlyCategoryTotals = async (req, res, next) => {

    try {
        const now = new Date();
        const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
        const startOfNextMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
        const query = {
            user: new mongoose.Types.ObjectId(req.user.id),
            date: { $gte: startOfMonth, $lt: startOfNextMonth },
            amount: { $gt: 0 },
        };

        const result = await Expense.aggregate([
            {
                $match: query
            },
            {
                $group: {
                    _id: "$category",
                    total: { $sum: "$amount" }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        res.status(200).json({
            message: "Monthly expenses by category retrieved successfully",
            data: {
                categoryTotals: result.map(({_id, total}) => ({
                    category: _id,
                    totalSpent: total / 100
                }))
            }
        });
    } catch (err) {
        console.error("Get monthly category totals error:", err);
        next(err);
    }

}

export const getExpenseById = async (req, res, next) => {
    try {
      const { id: expenseId } = matchedData(req);

      const expense = await Expense.findOne({
        user: req.user.id,
        _id: expenseId
      })


      if(!expense){
        return res.status(404).json({
            message: "Expense not found",
            data: { expense: null }
        })
      }

      res.status(200).json({
        message: "Expense retrieved successfully",
        data: {
          expense: {
            title: expense.title,
            amount: expense.amount / 100,
            date: expense.date,
            category: expense.category,
          },
        },
      });
    } catch (err) {
      console.error("Get expense by ID error:", err);
      next(err);
    }
}

export const addExpense = async (req, res, next) => {
    
    try{
        const user = req.user.id;
        const {title, amount, date, category} = matchedData(req);

        // Math.round for floating-point safety. 
        const paisaAmount = Math.round(amount * 100);

        const expense = await Expense.create({
            title,
            amount: paisaAmount,
            user,
            date,
            category
        })

        const rupeeAmount = expense.amount/100;

        res.status(201).json({
            message: 'Expense added successfully',
            data: {
                expense: {
                    title: expense.title,
                    amount: rupeeAmount,
                    date: expense.date,
                    category: expense.category
                }
            }
        })

    }catch(err){
        console.error("Add expense error:", err)
        next(err)
    }
}

export const updateExpense = async (req, res, next) => {
    try{

        const {id: expenseId, title, amount, date, category } = matchedData(req);

        const data = {};

        if (title !== undefined) data.title = title;
        if (amount !== undefined) data.amount = Math.round(amount * 100);
        if (date !== undefined) data.date = date;
        if (category !== undefined) data.category = category;

        const expense = await Expense.findOneAndUpdate(
            {user: req.user.id, _id: expenseId},
            data,
            {returnDocument: "after", runValidators: true} // runs schema validations
        ).select("title amount date category");

        if(!expense){
            return res.status(404).json({
                message: "Expense not found"
            })
        }
    
        res.status(200).json({
            message: "Expense updated successfully",
            data: {
                expense: {
                    id: expense._id,
                    title: expense.title,
                    amount: expense.amount / 100, // convert back to rupees
                    date: expense.date,
                    category: expense.category
                }
            }
        })

    }catch(err){
        console.error("Update expense error: ", err);
        next(err);
    }
}

export const deleteExpense = async (req, res, next) => {

    try {
        const { id: expenseId } = matchedData(req);

        const expense = await Expense.deleteOne({ user: req.user.id, _id: expenseId });

        if (expense.deletedCount === 0) {
                return res.status(404).json({
                    message: "Expense not found."
                });
            }

        res.status(200).json({
            message: "Expense deleted successfully",
        });
    } catch (err) {
        console.error("Delete expense error:", err);
        next(err);
    }
}

