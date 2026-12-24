
const express = require("express");

const router = express.Router();

const {
    createApplication,
    getApplications,
    updateApplication,
    deleteApplication
} = require("../controllers/applicationController");

// Create a new application
router.post("/", createApplication);

// Get all applications
router.get("/", getApplications);

// Update an application
router.put("/:id", updateApplication);

// Delete an application
router.delete("/:id", deleteApplication);

module.exports = router;

