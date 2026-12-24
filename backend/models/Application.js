
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        companyName: {
            type: String,
            required: [true, "Company name is required"],
            trim: true,
            minlength: [2, "Company name must contain at least 2 characters"]
        },

        jobRole: {
            type: String,
            required: [true, "Job role is required"],
            trim: true,
            minlength: [2, "Job role must contain at least 2 characters"]
        },

        package: {
            type: Number,
            min: [0, "Package cannot be negative"]
        },

        status: {
            type: String,
            enum: [
                "Applied",
                "Assessment",
                "Interview",
                "Selected",
                "Rejected"
            ],
            default: "Applied"
        },

        location: {
            type: String,
            trim: true,
            default: null
        },

        appliedDate: {
            type: Date,
            default: Date.now
        },

        notes: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

// Database indexes for frequently queried fields
applicationSchema.index({ companyName: 1 });
applicationSchema.index({ status: 1 });
applicationSchema.index({ appliedDate: -1 });

module.exports = mongoose.model(
    "Application",
    applicationSchema
);
