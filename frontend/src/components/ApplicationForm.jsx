
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import {
    X,
    Building2,
    BriefcaseBusiness,
    MapPin,
    IndianRupee,
    CalendarDays,
    FileText,
    Plus,
    Save
} from "lucide-react";

import API from "../services/api";

const getInitialFormData = () => ({
    companyName: "",
    jobRole: "",
    package: "",
    status: "Applied",
    location: "",
    appliedDate: new Date().toISOString().split("T")[0],
    notes: ""
});

function ApplicationForm({
    isOpen,
    onClose,
    onSuccess,
    application = null
}) {
    const [formData, setFormData] = useState(getInitialFormData());
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const isEditing = Boolean(application);

    useEffect(() => {
        if (isOpen) {
            if (application) {
                setFormData({
                    companyName: application.companyName || "",
                    jobRole: application.jobRole || "",
                    package: application.package ?? "",
                    status: application.status || "Applied",
                    location: application.location || "",
                    appliedDate: application.appliedDate
                        ? new Date(application.appliedDate)
                            .toISOString()
                            .split("T")[0]
                        : new Date().toISOString().split("T")[0],
                    notes: application.notes || ""
                });
            } else {
                setFormData(getInitialFormData());
            }

            setError("");
        }
    }, [isOpen, application]);

    const handleChange = event => {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async event => {
        event.preventDefault();
        setError("");

        if (
            !formData.companyName.trim() ||
            !formData.jobRole.trim()
        ) {
            setError("Company name and job role are required.");
            return;
        }

        if (
            formData.package !== "" &&
            (!Number.isFinite(Number(formData.package)) ||
                Number(formData.package) < 0)
        ) {
            setError("Please enter a valid non-negative package.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                ...formData,
                companyName: formData.companyName.trim(),
                jobRole: formData.jobRole.trim(),
                package:
                    formData.package === ""
                        ? undefined
                        : Number(formData.package)
            };

            if (isEditing) {
                await API.put(
                    `/applications/${application._id}`,
                    payload
                );
            } else {
                await API.post("/applications", payload);
            }

            onSuccess();
            onClose();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save application. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    className="modal-backdrop"
                    onClick={saving ? undefined : onClose}
                >
                    <motion.div
                        className="application-modal"
                        initial={{ opacity: 0, scale: 0.94, y: 25 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.94, y: 20 }}
                        transition={{ duration: 0.25 }}
                        onClick={event => event.stopPropagation()}
                    >
                        <div className="modal-header">
                            <div>
                                <span className="section-overline">
                                    PLACEMENT TRACKER
                                </span>

                                <h2>
                                    {isEditing
                                        ? "Edit Application"
                                        : "Add Application"}
                                </h2>

                                <p>
                                    {isEditing
                                        ? "Update your job application details."
                                        : "Record a new job opportunity."}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="modal-close"
                                onClick={onClose}
                                disabled={saving}
                                aria-label="Close form"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">

                                <label className="form-field">
                                    <span>
                                        <Building2 size={15} />
                                        Company name *
                                    </span>

                                    <input
                                        name="companyName"
                                        value={formData.companyName}
                                        onChange={handleChange}
                                        placeholder="e.g. TCS"
                                        minLength={2}
                                        maxLength={100}
                                        required
                                    />
                                </label>

                                <label className="form-field">
                                    <span>
                                        <BriefcaseBusiness size={15} />
                                        Job role *
                                    </span>

                                    <input
                                        name="jobRole"
                                        value={formData.jobRole}
                                        onChange={handleChange}
                                        placeholder="e.g. Software Engineer"
                                        minLength={2}
                                        maxLength={100}
                                        required
                                    />
                                </label>

                                <label className="form-field">
                                    <span>
                                        <IndianRupee size={15} />
                                        Package (LPA)
                                    </span>

                                    <input
                                        type="number"
                                        name="package"
                                        value={formData.package}
                                        onChange={handleChange}
                                        placeholder="e.g. 6"
                                        min="0"
                                        step="0.01"
                                    />
                                </label>

                                <label className="form-field">
                                    <span>
                                        <MapPin size={15} />
                                        Location
                                    </span>

                                    <input
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        placeholder="e.g. Hyderabad"
                                        maxLength={100}
                                    />
                                </label>

                                <label className="form-field">
                                    <span>
                                        <BriefcaseBusiness size={15} />
                                        Application status
                                    </span>

                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >
                                        <option value="Applied">Applied</option>
                                        <option value="Assessment">Assessment</option>
                                        <option value="Interview">Interview</option>
                                        <option value="Selected">Selected</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>
                                </label>

                                <label className="form-field">
                                    <span>
                                        <CalendarDays size={15} />
                                        Applied date
                                    </span>

                                    <input
                                        type="date"
                                        name="appliedDate"
                                        value={formData.appliedDate}
                                        onChange={handleChange}
                                        required
                                    />
                                </label>

                                <label className="form-field full-width">
                                    <span>
                                        <FileText size={15} />
                                        Notes
                                    </span>

                                    <textarea
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleChange}
                                        placeholder="Add interview details, job description or other notes..."
                                        rows={3}
                                        maxLength={2000}
                                    />
                                </label>

                            </div>

                            {error && (
                                <p className="form-error">{error}</p>
                            )}

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={onClose}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={saving}
                                >
                                    {isEditing
                                        ? <Save size={17} />
                                        : <Plus size={17} />}

                                    {saving
                                        ? "Saving..."
                                        : isEditing
                                            ? "Update Application"
                                            : "Save Application"}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

export default ApplicationForm;
