
const PlacementDrive = require("../models/PlacementDrive");

// ADMIN: CREATE A PLACEMENT DRIVE
const createPlacementDrive = async (req, res) => {
    try {
        const {
            companyName,
            jobRole,
            description,
            package: salaryPackage,
            location,
            eligibleBranches,
            graduationYear,
            minimumCGPA,
            maximumBacklogs,
            applicationDeadline
        } = req.body;

        if (
            !companyName ||
            !jobRole ||
            salaryPackage === undefined ||
            graduationYear === undefined ||
            minimumCGPA === undefined ||
            !applicationDeadline
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required placement drive details."
            });
        }

        if (
            !Number.isFinite(Number(salaryPackage)) ||
            Number(salaryPackage) < 0 ||
            !Number.isInteger(Number(graduationYear)) ||
            !Number.isFinite(Number(minimumCGPA)) ||
            Number(minimumCGPA) < 0 ||
            Number(minimumCGPA) > 10 ||
            !Number.isInteger(Number(maximumBacklogs ?? 0)) ||
            Number(maximumBacklogs ?? 0) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid package and eligibility values."
            });
        }

        const deadline = new Date(applicationDeadline);

        if (Number.isNaN(deadline.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid application deadline."
            });
        }

        if (
            eligibleBranches !== undefined &&
            (!Array.isArray(eligibleBranches) ||
                eligibleBranches.some(
                    branch => typeof branch !== "string" || !branch.trim()
                ))
        ) {
            return res.status(400).json({
                success: false,
                message: "Eligible branches must be an array of valid branch names."
            });
        }

        const drive = await PlacementDrive.create({
            companyName: companyName.trim(),
            jobRole: jobRole.trim(),
            description,
            package: Number(salaryPackage),
            location,
            eligibleBranches: (eligibleBranches || []).map(
                branch => branch.trim()
            ),
            graduationYear: Number(graduationYear),
            minimumCGPA: Number(minimumCGPA),
            maximumBacklogs: Number(maximumBacklogs ?? 0),
            applicationDeadline: deadline,
            createdBy: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Placement drive created successfully.",
            drive
        });

    } catch (error) {
        console.error("CREATE PLACEMENT DRIVE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create placement drive."
        });
    }
};

// GET ALL OPEN PLACEMENT DRIVES
const getPlacementDrives = async (req, res) => {
    try {
        const drives = await PlacementDrive.find({
            status: "Open",
            applicationDeadline: { $gte: new Date() }
        })
            .populate("createdBy", "fullName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: drives.length,
            drives
        });

    } catch (error) {
        console.error("GET PLACEMENT DRIVES ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch placement drives."
        });
    }
};

// STUDENT: CHECK ELIGIBILITY FOR A DRIVE
const checkDriveEligibility = async (req, res) => {
    try {
        const drive = await PlacementDrive.findById(req.params.id);

        if (!drive) {
            return res.status(404).json({
                success: false,
                message: "Placement drive not found."
            });
        }

        const student = req.user;

        const reasons = [];

        if (drive.status !== "Open") {
            reasons.push("This placement drive is not open.");
        }

        if (new Date(drive.applicationDeadline) < new Date()) {
            reasons.push("The application deadline has passed.");
        }

        if (student.graduationYear !== drive.graduationYear) {
            reasons.push("Graduation year does not match.");
        }

        if (student.cgpa === null || student.cgpa === undefined) {
            reasons.push("Please update your CGPA in your profile.");
        } else if (student.cgpa < drive.minimumCGPA) {
            reasons.push("CGPA is below the required minimum.");
        }

        if (
            student.activeBacklogs === null ||
            student.activeBacklogs === undefined
        ) {
            reasons.push("Please update your active backlogs in your profile.");
        } else if (student.activeBacklogs > drive.maximumBacklogs) {
            reasons.push("Active backlogs exceed the allowed limit.");
        }

        if (
            drive.eligibleBranches.length > 0 &&
            !drive.eligibleBranches.some(
                branch => branch.toLowerCase() === (student.branch || "").toLowerCase()
            )
        ) {
            reasons.push("Your branch is not eligible for this drive.");
        }

        return res.status(200).json({
            success: true,
            eligible: reasons.length === 0,
            reasons,
            message: reasons.length === 0
                ? "You are eligible for this placement drive."
                : "You are currently not eligible for this placement drive."
        });

    } catch (error) {
        console.error("CHECK ELIGIBILITY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to check eligibility."
        });
    }
};

module.exports = {
    createPlacementDrive,
    getPlacementDrives,
    checkDriveEligibility
};
