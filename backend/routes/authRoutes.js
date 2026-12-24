
const express = require("express");
const router = express.Router();

const rateLimit = require("express-rate-limit");

const {
    registerStudent,
    loginUser,
    getMe,
    updateStudentProfile
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many attempts. Please try again later."
    }
});

// Public routes
router.post("/register", authLimiter, registerStudent);
router.post("/login", authLimiter, loginUser);

// Protected routes
router.get("/me", protect, getMe);
router.put("/profile", protect, updateStudentProfile);

module.exports = router;
