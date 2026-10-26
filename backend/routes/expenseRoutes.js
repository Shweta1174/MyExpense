const express = require("express");

const {
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense
} = require("../controllers/expenseController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET all expenses
router.get("/", authMiddleware, getExpenses);

// ADD expense
router.post("/", authMiddleware, addExpense);

// UPDATE expense
router.put("/:id", authMiddleware, updateExpense);

// DELETE expense
router.delete("/:id", authMiddleware, deleteExpense);

module.exports = router;