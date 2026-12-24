
const mongoose = require("mongoose");

const placementApplicationSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        placementDrive: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PlacementDrive",
            required: true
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

        appliedAt: {
            type: Date,
            default: Date.now
        },

        notes: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

// A student can apply only once to each placement drive.
placementApplicationSchema.index(
    { student: 1, placementDrive: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "PlacementApplication",
    placementApplicationSchema
);
