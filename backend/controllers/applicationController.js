
const Application = require("../models/Application");

// @desc    Create a new job application
// @route   POST /api/applications
const createApplication = async (req, res) => {
    try {
        const {
            companyName,
            jobRole,
            package: salaryPackage,
            status,
            location,
            appliedDate,
            notes
        } = req.body;

        const application = await Application.create({
            companyName,
            jobRole,
            package: salaryPackage,
            status,
            location,
            appliedDate,
            notes
        });

        res.status(201).json({
            success: true,
            message: "Application created successfully",
            data: application
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get all job applications
// @route   GET /api/applications
const getApplications = async (req, res) => {
    try {
        const applications = await Application.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            count: applications.length,
            data: applications
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update a job application
// @route   PUT /api/applications/:id
const updateApplication = async (req, res) => {
    try {
        const application = await Application.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Application updated successfully",
            data: application
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete a job application
// @route   DELETE /api/applications/:id
const deleteApplication = async (req, res) => {
    try {
        const application = await Application.findByIdAndDelete(
            req.params.id
        );

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Application deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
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

module.exports = {
    createApplication,
    getApplications,
    updateApplication,
    deleteApplication
};