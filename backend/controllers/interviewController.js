
const Interview = require("../models/Interview");
const PlacementApplication = require("../models/PlacementApplication");

// ADMIN: CREATE INTERVIEW FOR AN APPLICANT
const createInterview = async (req, res) => {
    try {
        const {
            applicationId,
            round,
            interviewDate,
            interviewTime,
            mode,
            meetingLink,
            location,
            notes
        } = req.body;

        if (!applicationId || !round || !interviewDate || !interviewTime) {
            return res.status(400).json({
                success: false,
                message: "Application ID, round, date and time are required."
            });
        }

        const application = await PlacementApplication.findById(applicationId)
            .populate("student", "fullName email")
            .populate("placementDrive");

        if (!application || !application.student || !application.placementDrive) {
            return res.status(404).json({
                success: false,
                message: "Placement application or its details not found."
            });
        }

        if (["Rejected", "Selected"].includes(application.status)) {
            return res.status(400).json({
                success: false,
                message: "Cannot schedule an interview for this application status."
            });
        }

        const date = new Date(interviewDate);

        if (Number.isNaN(date.getTime()) || date <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid future interview date."
            });
        }

        const interview = await Interview.create({
            student: application.student._id,
            placementApplication: application._id,
            placementDrive: application.placementDrive._id,
            companyName: application.placementDrive.companyName,
            jobRole: application.placementDrive.jobRole,
            round,
            interviewDate: date,
            interviewTime,
            mode: mode || "Online",
            meetingLink: meetingLink || "",
            location: location || "",
            notes: notes || ""
        });

        // Automatically update application status
        application.status = "Interview";
        await application.save();

        return res.status(201).json({
            success: true,
            message: "Interview scheduled and student application updated successfully.",
            interview
        });

    } catch (error) {
        console.error("CREATE INTERVIEW ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to schedule interview."
        });
    }
};


// ADMIN: VIEW ALL INTERVIEWS
const getInterviews = async (req, res) => {
    try {
        const interviews = await Interview.find()
            .populate("student", "fullName email branch")
            .populate("placementApplication")
            .populate("placementDrive", "companyName jobRole")
            .sort({ interviewDate: 1, interviewTime: 1 });

        return res.status(200).json({
            success: true,
            count: interviews.length,
            data: interviews
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch interviews."
        });
    }
};


// STUDENT: VIEW OWN INTERVIEWS
const getMyInterviews = async (req, res) => {
    try {
        const interviews = await Interview.find({
            student: req.user._id
        })
            .populate("placementDrive", "companyName jobRole location")
            .sort({ interviewDate: 1, interviewTime: 1 });

        return res.status(200).json({
            success: true,
            count: interviews.length,
            data: interviews
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch your interviews."
        });
    }
};


// GET SINGLE INTERVIEW
const getInterviewById = async (req, res) => {
    try {
        const interview = await Interview.findById(req.params.id)
            .populate("student", "fullName email")
            .populate("placementDrive");

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found."
            });
        }

        if (
            req.user.role !== "admin" &&
            interview.student._id.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot access this interview."
            });
        }

        return res.status(200).json({
            success: true,
            data: interview
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Invalid interview ID."
        });
    }
};


// ADMIN: UPDATE INTERVIEW
const updateInterview = async (req, res) => {
    try {
        const allowedFields = [
            "round",
            "interviewDate",
            "interviewTime",
            "mode",
            "meetingLink",
            "location",
            "status",
            "notes"
        ];

        const updates = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const interview = await Interview.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Interview updated successfully.",
            data: interview
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ADMIN: DELETE INTERVIEW
const deleteInterview = async (req, res) => {
    try {
        const interview = await Interview.findByIdAndDelete(req.params.id);

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Interview deleted successfully."
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Invalid interview ID."
        });
    }
};


module.exports = {
    createInterview,
    getInterviews,
    getMyInterviews,
    getInterviewById,
    updateInterview,
    deleteInterview
};
