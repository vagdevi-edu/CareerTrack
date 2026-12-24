
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate JWT token
const generateToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing from environment variables.");
    }

    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "7d"
        }
    );
};

// STUDENT REGISTRATION
const registerStudent = async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, email and password."
            });
        }

        if (
            typeof fullName !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid input format."
            });
        }

        const trimmedName = fullName.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (trimmedName.length < 2) {
            return res.status(400).json({
                success: false,
                message: "Name must contain at least 2 characters."
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        // Public registration always creates a student
        const user = await User.create({
            fullName: trimmedName,
            email: normalizedEmail,
            password: hashedPassword,
            role: "student"
        });

        const token = generateToken(user);

        return res.status(201).json({
            success: true,
            message: "Student account created successfully.",
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("REGISTRATION ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to register student."
        });
    }
};

// STUDENT / ADMIN LOGIN
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter email and password."
            });
        }

        if (
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid input format."
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("LOGIN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to log in."
        });
    }
};

// GET LOGGED-IN USER PROFILE
const getMe = async (req, res) => {
    try {
        return res.status(200).json({
            success: true,
            user: {
                id: req.user._id,
                fullName: req.user.fullName,
                email: req.user.email,
                role: req.user.role,
                branch: req.user.branch,
                graduationYear: req.user.graduationYear,
                cgpa: req.user.cgpa,
                activeBacklogs: req.user.activeBacklogs
            }
        });

    } catch (error) {
        console.error("GET PROFILE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch user profile."
        });
    }
};

// UPDATE STUDENT ACADEMIC PROFILE
const updateStudentProfile = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can update student profiles."
            });
        }

        const {
            branch,
            graduationYear,
            cgpa,
            activeBacklogs
        } = req.body;

        if (
            !branch ||
            graduationYear === undefined ||
            cgpa === undefined ||
            activeBacklogs === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide branch, graduation year, CGPA and active backlogs."
            });
        }

        const validBranches = ["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL", "MCA"];

        const normalizedBranch = branch.trim().toUpperCase();

        if (!validBranches.includes(normalizedBranch)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a supported branch."
            });
        }

        const year = Number(graduationYear);
        const score = Number(cgpa);
        const backlogs = Number(activeBacklogs);

        if (
            !Number.isInteger(year) ||
            year < 2020 ||
            year > 2100 ||
            !Number.isFinite(score) ||
            score < 0 ||
            score > 10 ||
            !Number.isInteger(backlogs) ||
            backlogs < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid academic details."
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            {
                branch: normalizedBranch,
                graduationYear: year,
                cgpa: score,
                activeBacklogs: backlogs
            },
            {
                new: true,
                runValidators: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "Student profile updated successfully.",
            user: {
                id: updatedUser._id,
                fullName: updatedUser.fullName,
                email: updatedUser.email,
                role: updatedUser.role,
                branch: updatedUser.branch,
                graduationYear: updatedUser.graduationYear,
                cgpa: updatedUser.cgpa,
                activeBacklogs: updatedUser.activeBacklogs
            }
        });

    } catch (error) {
        console.error("UPDATE STUDENT PROFILE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update student profile."
        });
    }
};

// EXPORT CONTROLLERS
module.exports = {
    registerStudent,
    loginUser,
    getMe,
    updateStudentProfile
};