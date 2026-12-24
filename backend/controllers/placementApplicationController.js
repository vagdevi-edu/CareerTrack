
const PlacementApplication = require("../models/PlacementApplication");
const PlacementDrive = require("../models/PlacementDrive");

// STUDENT: APPLY FOR A PLACEMENT DRIVE
const applyForPlacementDrive = async (req, res) => {
    try {
        const student = req.user;
        const { driveId } = req.body;

        if (student.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can apply for placement drives."
            });
        }

        if (!driveId) {
            return res.status(400).json({
                success: false,
                message: "Placement drive ID is required."
            });
        }

        if (!/^[a-fA-F0-9]{24}$/.test(driveId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid placement drive ID."
            });
        }

        const drive = await PlacementDrive.findById(driveId);

        if (!drive) {
            return res.status(404).json({
                success: false,
                message: "Placement drive not found."
            });
        }

        // Check whether drive is open
        if (
            drive.status !== "Open" ||
            new Date(drive.applicationDeadline) < new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "This placement drive is closed."
            });
        }

        // Verify eligibility again on the server
        const reasons = [];

        if (student.graduationYear !== drive.graduationYear) {
            reasons.push("Graduation year does not match.");
        }

        if (
            student.cgpa === null ||
            student.cgpa === undefined
        ) {
            reasons.push("Please update your CGPA.");
        } else if (student.cgpa < drive.minimumCGPA) {
            reasons.push("CGPA is below the required minimum.");
        }

        if (
            student.activeBacklogs === null ||
            student.activeBacklogs === undefined
        ) {
            reasons.push("Please update your active backlogs.");
        } else if (
            student.activeBacklogs > drive.maximumBacklogs
        ) {
            reasons.push("Active backlogs exceed the allowed limit.");
        }

        if (
            drive.eligibleBranches.length > 0 &&
            !drive.eligibleBranches.some(
                branch =>
                    branch.toLowerCase() ===
                    (student.branch || "").toLowerCase()
            )
        ) {
            reasons.push("Your branch is not eligible.");
        }

        if (reasons.length > 0) {
            return res.status(403).json({
                success: false,
                message: "You are not eligible for this placement drive.",
                reasons
            });
        }

        // Prevent duplicate applications
        const existingApplication = await PlacementApplication.findOne({
            student: student._id,
            placementDrive: drive._id
        });

        if (existingApplication) {
            return res.status(409).json({
                success: false,
                message: "You have already applied for this placement drive."
            });
        }

        const application = await PlacementApplication.create({
            student: student._id,
            placementDrive: drive._id
        });

        return res.status(201).json({
            success: true,
            message: "Application submitted successfully!",
            application
        });

    } catch (error) {
        console.error("APPLY FOR PLACEMENT ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already applied for this placement drive."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to submit placement application."
        });
    }
};

// STUDENT: VIEW OWN PLACEMENT APPLICATIONS
const getMyPlacementApplications = async (req, res) => {
    try {
        const applications = await PlacementApplication.find({
            student: req.user._id
        })
            .populate("placementDrive")
            .sort({ appliedAt: -1 });

        return res.status(200).json({
            success: true,
            count: applications.length,
            applications
        });

    } catch (error) {
        console.error("GET MY APPLICATIONS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your placement applications."
        });
    }
};

// ADMIN: VIEW ALL STUDENT PLACEMENT APPLICATIONS
const getAllPlacementApplications = async (req, res) => {
    try {
        const applications = await PlacementApplication.find()
            .populate(
                "student",
                "fullName email branch graduationYear cgpa activeBacklogs"
            )
            .populate(
                "placementDrive",
                "companyName jobRole package location"
            )
            .sort({ appliedAt: -1 });

        return res.status(200).json({
            success: true,
            count: applications.length,
            applications
        });

    } catch (error) {
        console.error("GET ALL APPLICATIONS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch placement applications."
        });
    }
};


// ADMIN: UPDATE STUDENT APPLICATION STATUS
const updatePlacementApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Applied",
            "Assessment",
            "Interview",
            "Selected",
            "Rejected"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application status."
            });
        }

        const application = await PlacementApplication.findByIdAndUpdate(
            req.params.id,
            { status },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("student", "fullName email branch")
            .populate("placementDrive", "companyName jobRole");

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Placement application not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Application status updated successfully.",
            application
        });

    } catch (error) {
        console.error("UPDATE APPLICATION STATUS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update application status."
        });
    }
};


module.exports = {
    applyForPlacementDrive,
    getMyPlacementApplications,
    getAllPlacementApplications,
    updatePlacementApplicationStatus
};

