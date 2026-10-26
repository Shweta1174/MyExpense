const db = require("../config/db");

// ===============================
// ADD EXPENSE
// ===============================

const addExpense = async (req, res) => {
    try {
        const {
    amount,
    category,
    description,
    date,
    payment_method,
    receipt_url
} = req.body;

        // Validate required fields
        if (!amount || !category || !date) {
            return res.status(400).json({
                message: "Amount, category and date are required"
            });
        }

        // Get logged-in user's ID from JWT
        const user_id = req.user.user_id;

        // Insert expense
        const [result] = await db.query(
           `INSERT INTO expenses
(user_id, amount, category, description, date, payment_method, receipt_url)
VALUES (?, ?, ?, ?, ?, ?, ?)`,
[
    user_id,
    amount,
    category,
    description || null,
    date,
    payment_method || null,
    receipt_url || null
]
        );

        res.status(201).json({
            message: "Expense added successfully",
            expense_id: result.insertId
        });

    } catch (error) {
        console.error("Add expense error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// ===============================
// GET EXPENSES
// ===============================

const getExpenses = async (req, res) => {
    try {
        const user_id = req.user.user_id;

        const [expenses] = await db.query(
            `SELECT *
             FROM expenses
             WHERE user_id = ?
             ORDER BY date DESC, expense_id DESC`,
            [user_id]
        );

        res.json({
            message: "Expenses fetched successfully",
            expenses: expenses
        });

    } catch (error) {
        console.error("Get expenses error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// ===============================
// UPDATE EXPENSE
// ===============================

const updateExpense = async (req, res) => {
    try {
        const user_id = req.user.user_id;
        const expense_id = req.params.id;

        const {
            amount,
            category,
            description,
            date,
            payment_method
        } = req.body;

        // Validate required fields
        if (!amount || !category || !date) {
            return res.status(400).json({
                message: "Amount, category and date are required"
            });
        }

        const [result] = await db.query(
            `UPDATE expenses
             SET amount = ?,
                 category = ?,
                 description = ?,
                 date = ?,
                 payment_method = ?
             WHERE expense_id = ? AND user_id = ?`,
            [
                amount,
                category,
                description || null,
                date,
                payment_method || null,
                expense_id,
                user_id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.json({
            message: "Expense updated successfully"
        });

    } catch (error) {
        console.error("Update expense error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// ===============================
// DELETE EXPENSE
// ===============================

const deleteExpense = async (req, res) => {
    try {
        const user_id = req.user.user_id;
        const expense_id = req.params.id;

        const [result] = await db.query(
            `DELETE FROM expenses
             WHERE expense_id = ? AND user_id = ?`,
            [expense_id, user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.json({
            message: "Expense deleted successfully"
        });

    } catch (error) {
        console.error("Delete expense error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// ===============================
// EXPORT FUNCTIONS
// ===============================

module.exports = {
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense
};