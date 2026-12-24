
const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
    {
        // Student receiving the interview schedule
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        // Application associated with this interview
        placementApplication: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PlacementApplication",
            required: true,
            index: true
        },

        // Placement drive associated with this interview
        placementDrive: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PlacementDrive",
            required: true
        },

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

        round: {
            type: String,
            required: [true, "Interview round is required"],
            trim: true
        },

        interviewDate: {
            type: Date,
            required: [true, "Interview date is required"]
        },

        interviewTime: {
            type: String,
            required: [true, "Interview time is required"],
            trim: true
        },

        mode: {
            type: String,
            enum: ["Online", "Offline", "Phone"],
            default: "Online"
        },

        meetingLink: {
            type: String,
            trim: true,
            default: ""
        },

        location: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: [
                "Scheduled",
                "Completed",
                "Rescheduled",
                "Cancelled"
            ],
            default: "Scheduled"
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

interviewSchema.index({ interviewDate: 1 });
interviewSchema.index({ status: 1 });
interviewSchema.index({ student: 1, interviewDate: 1 });

module.exports = mongoose.model("Interview", interviewSchema);
