
const mongoose = require("mongoose");

const placementDriveSchema = new mongoose.Schema(
    {
        companyName: {
            type: String,
            required: [true, "Company name is required"],
            trim: true
        },

        jobRole: {
            type: String,
            required: [true, "Job role is required"],
            trim: true
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        package: {
            type: Number,
            required: [true, "Package is required"],
            min: [0, "Package cannot be negative"]
        },

        location: {
            type: String,
            trim: true,
            default: ""
        },

        eligibleBranches: {
            type: [String],
            default: []
        },

        graduationYear: {
            type: Number,
            required: [true, "Graduation year is required"]
        },

        minimumCGPA: {
            type: Number,
            required: true,
            min: 0,
            max: 10
        },

        maximumBacklogs: {
            type: Number,
            default: 0,
            min: 0
        },

        applicationDeadline: {
            type: Date,
            required: [true, "Application deadline is required"]
        },

        status: {
            type: String,
            enum: ["Open", "Closed", "Draft"],
            default: "Open"
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

placementDriveSchema.index({ status: 1, applicationDeadline: 1 });
placementDriveSchema.index({ graduationYear: 1 });

module.exports = mongoose.model(
    "PlacementDrive",
    placementDriveSchema
);
