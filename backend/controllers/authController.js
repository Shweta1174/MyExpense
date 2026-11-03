const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        const [existingUser] = await db.query(
            "SELECT user_id FROM users WHERE email = ?",
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await db.query(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [name, email, hashedPassword]
        );

        res.status(201).json({
            message: "User registered successfully",
            user_id: result.insertId
        });

    } catch (error) {
        console.error("Signup error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const [users] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = users[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                user_id: user.user_id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        res.json({
            message: "Login successful",
            token: token,
            user: {
                user_id: user.user_id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
};

const getProfile = async (req, res) => {
    try {
        const [users] = await db.query(
            "SELECT user_id, name, email FROM users WHERE user_id = ?",
            [req.user.user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({ user: users[0] });
    } catch (error) {
        console.error("Get profile error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name?.trim() || !email?.trim()) {
            return res.status(400).json({
                message: "Name and email are required"
            });
        }

        const [existingUsers] = await db.query(
            "SELECT user_id FROM users WHERE email = ? AND user_id != ?",
            [email.trim(), req.user.user_id]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                message: "Email is already used by another account"
            });
        }

        await db.query(
            "UPDATE users SET name = ?, email = ? WHERE user_id = ?",
            [name.trim(), email.trim(), req.user.user_id]
        );

        res.json({
            message: "Profile updated successfully",
            user: {
                user_id: req.user.user_id,
                name: name.trim(),
                email: email.trim()
            }
        });
    } catch (error) {
        console.error("Update profile error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
};

// =====================================
// GET USER SETTINGS
// =====================================

const getSettings = async (req, res) => {
    try {
        const [users] = await db.query(
            "SELECT currency, account_type FROM users WHERE user_id = ?",
            [req.user.user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({ settings: users[0] });

    } catch (error) {
        console.error("Get settings error:", error.message);
        res.status(500).json({
            message: "Unable to load settings"
        });
    }
};


// =====================================
// UPDATE USER SETTINGS
// =====================================

const updateSettings = async (req, res) => {
    try {
        const { currency, account_type } = req.body;

        const allowedCurrencies = [
            "INR", "USD", "EUR", "GBP", "AED", "JPY"
        ];

        const allowedAccountTypes = [
            "Personal", "Student", "Professional", "Family"
        ];

        if (
            !allowedCurrencies.includes(currency) ||
            !allowedAccountTypes.includes(account_type)
        ) {
            return res.status(400).json({
                message: "Invalid currency or account type"
            });
        }

        await db.query(
            `UPDATE users
             SET currency = ?, account_type = ?
             WHERE user_id = ?`,
            [currency, account_type, req.user.user_id]
        );

        res.json({
            message: "Preferences saved successfully",
            settings: { currency, account_type }
        });

    } catch (error) {
        console.error("Update settings error:", error.message);
        res.status(500).json({
            message: "Unable to update settings"
        });
    }
};

module.exports = {
    signup,
    login,
    getProfile,
    updateProfile,
    getSettings,
    updateSettings
};
