
import { useEffect, useState } from "react";
import API from "../services/api";
import { X, CalendarDays } from "lucide-react";

const initialForm = {
    applicationId: "",
    round: "Technical Interview",
    interviewDate: "",
    interviewTime: "",
    mode: "Online",
    meetingLink: "",
    location: "",
    notes: ""
};

function InterviewForm({ isOpen, onClose, onSuccess, interview = null }) {
    const [formData, setFormData] = useState(initialForm);
    const [applications, setApplications] = useState([]);
    const [saving, setSaving] = useState(false);
    const [loadingApplications, setLoadingApplications] = useState(false);
    const [error, setError] = useState("");

    const isEditing = Boolean(interview);

    useEffect(() => {
        if (!isOpen) return;

        setError("");

        if (interview) {
            setFormData({
                ...initialForm,
                applicationId: interview.placementApplication?._id ||
                    interview.placementApplication || "",
                round: interview.round || "",
                interviewDate: interview.interviewDate
                    ? new Date(interview.interviewDate).toISOString().split("T")[0]
                    : "",
                interviewTime: interview.interviewTime || "",
                mode: interview.mode || "Online",
                meetingLink: interview.meetingLink || "",
                location: interview.location || "",
                notes: interview.notes || ""
            });
        } else {
            setFormData(initialForm);
        }

        const loadApplications = async () => {
            try {
                setLoadingApplications(true);
                const response = await API.get("/placement-applications/all");

                const pending = (response.data.applications || []).filter(
                    app => !["Selected", "Rejected"].includes(app.status)
                );

                setApplications(pending);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load student applicants."
                );
            } finally {
                setLoadingApplications(false);
            }
        };

        loadApplications();
    }, [interview, isOpen]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");

        try {
            if (isEditing) {
                await API.put(`/interviews/${interview._id}`, {
                    round: formData.round,
                    interviewDate: formData.interviewDate,
                    interviewTime: formData.interviewTime,
                    mode: formData.mode,
                    meetingLink: formData.meetingLink,
                    location: formData.location,
                    notes: formData.notes
                });
            } else {
                await API.post("/interviews", formData);
            }

            await onSuccess();
            onClose();
            setFormData(initialForm);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save interview. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="application-modal"
                onClick={event => event.stopPropagation()}
            >
                <div className="modal-header">
                    <div>
                        <span className="section-overline">
                            INTERVIEW MANAGEMENT
                        </span>
                        <h2>
                            {isEditing ? "Edit Interview" : "Schedule Interview"}
                        </h2>
                        <p>
                            Schedule an interview for a placement applicant.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="modal-close"
                        onClick={onClose}
                        aria-label="Close form"
                    >
                        <X size={21} />
                    </button>
                </div>

                {error && (
                    <div className="error-banner">{error}</div>
                )}

                <form onSubmit={handleSubmit} className="application-form">

                    {!isEditing && (
                        <label className="form-field full-width">
                            Select Student Applicant *
                            <select
                                name="applicationId"
                                value={formData.applicationId}
                                onChange={handleChange}
                                required
                                disabled={loadingApplications}
                            >
                                <option value="">
                                    {loadingApplications
                                        ? "Loading applicants..."
                                        : "Choose an applicant"}
                                </option>

                                {applications.map(app => (
                                    <option key={app._id} value={app._id}>
                                        {app.student?.fullName || "Student"} —{" "}
                                        {app.placementDrive?.companyName || "Company"} (
                                        {app.status})
                                    </option>
                                ))}
                            </select>
                        </label>
                    )}

                    {isEditing && (
                        <p className="form-hint">
                            Editing interview for{" "}
                            {interview?.student?.fullName || "the selected student"}.
                        </p>
                    )}

                    <div className="form-grid">

                        <label className="form-field">
                            Interview Round *
                            <input
                                name="round"
                                value={formData.round}
                                onChange={handleChange}
                                placeholder="e.g. Technical Round 1"
                                required
                            />
                        </label>

                        <label className="form-field">
                            Interview Mode
                            <select
                                name="mode"
                                value={formData.mode}
                                onChange={handleChange}
                            >
                                <option value="Online">Online</option>
                                <option value="Offline">Offline</option>
                                <option value="Phone">Phone</option>
                            </select>
                        </label>

                        <label className="form-field">
                            Interview Date *
                            <input
                                type="date"
                                name="interviewDate"
                                min={new Date().toLocaleDateString("en-CA")}
                                value={formData.interviewDate}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label className="form-field">
                            Interview Time *
                            <input
                                type="time"
                                name="interviewTime"
                                value={formData.interviewTime}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        {formData.mode === "Online" && (
                            <label className="form-field">
                                Meeting Link
                                <input
                                    type="url"
                                    name="meetingLink"
                                    value={formData.meetingLink}
                                    onChange={handleChange}
                                    placeholder="https://meet.google.com/..."
                                />
                            </label>
                        )}

                        {formData.mode === "Offline" && (
                            <label className="form-field">
                                Interview Location
                                <input
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="Office address"
                                />
                            </label>
                        )}

                    </div>

                    <label className="form-field full-width">
                        Preparation Notes
                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            placeholder="Topics to prepare, reminders..."
                            rows="4"
                        />
                    </label>

                    <div className="form-actions">
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={
                                saving ||
                                loadingApplications ||
                                (!isEditing && applications.length === 0)
                            }
                        >
                            <CalendarDays size={17} />
                            {saving
                                ? "Saving..."
                                : isEditing
                                    ? "Update Interview"
                                    : "Publish Interview Schedule"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default InterviewForm;
