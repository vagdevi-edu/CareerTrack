
const express = require("express");
const router = express.Router();

const {
    createInterview,
    getInterviews,
    getMyInterviews,
    getInterviewById,
    updateInterview,
    deleteInterview
} = require("../controllers/interviewController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// ADMIN: Create interview for an applicant
router.post("/", protect, adminOnly, createInterview);

// ADMIN: View all interviews
router.get("/", protect, adminOnly, getInterviews);

// STUDENT: View own interviews
router.get("/my-interviews", protect, getMyInterviews);

// ADMIN / STUDENT: View one interview (ownership checked in controller)
router.get("/:id", protect, getInterviewById);

// ADMIN: Update interview
router.put("/:id", protect, adminOnly, updateInterview);

// ADMIN: Delete interview
router.delete("/:id", protect, adminOnly, deleteInterview);

module.exports = router;
