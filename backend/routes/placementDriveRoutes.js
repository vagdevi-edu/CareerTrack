
const express = require("express");
const router = express.Router();

const {
    createPlacementDrive,
    getPlacementDrives,
    checkDriveEligibility
} = require("../controllers/placementDriveController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// Admin-only: Create placement drive
router.post("/", protect, adminOnly, createPlacementDrive);

// Logged-in users: View open placement drives
router.get("/", protect, getPlacementDrives);

// Students: Check eligibility
router.get("/:id/eligibility", protect, checkDriveEligibility);

module.exports = router;
