
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: [true, "Full name is required"],
            trim: true,
            minlength: 2
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            select: false
        },

        role: {
            type: String,
            enum: ["student", "admin"],
            default: "student",
            required: true
        },

        branch: {
            type: String,
            trim: true,
            default: ""
        },

        graduationYear: {
            type: Number,
            default: null
        },

        cgpa: {
            type: Number,
            min: 0,
            max: 10,
            default: null
        },

        activeBacklogs: {
            type: Number,
            min: 0,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);
