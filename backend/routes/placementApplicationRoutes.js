
const express = require("express");
const router = express.Router();

const {
    applyForPlacementDrive,
    getMyPlacementApplications,
    getAllPlacementApplications,
    updatePlacementApplicationStatus
} = require("../controllers/placementApplicationController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Student routes
router.post("/apply", protect, applyForPlacementDrive);
router.get("/my-applications", protect, getMyPlacementApplications);

// Admin routes
router.get("/all", protect, adminOnly, getAllPlacementApplications);

router.put(
    "/:id/status",
    protect,
    adminOnly,
    updatePlacementApplicationStatus
);

module.exports = router;
