const express = require("express");
//const { signup, login } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const {
    signup,
    login,
    getProfile,
    updateProfile,
    getSettings,
    updateSettings
} = require("../controllers/authController");


const router = express.Router();

router.post("/signup", signup);

router.post("/login", login);

router.get("/profile", authMiddleware, getProfile);

router.put("/profile", authMiddleware, updateProfile);

router.get("/protected", authMiddleware, (req, res) => {
    res.json({
        message: "You accessed a protected route! 🔐",
        user: req.user
    });
});

router.get("/settings", authMiddleware, getSettings);

router.put("/settings", authMiddleware, updateSettings);

module.exports = router;