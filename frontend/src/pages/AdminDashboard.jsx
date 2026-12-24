
import { useEffect, useState } from "react";
import {
    Building2,
    BriefcaseBusiness,
    Plus,
    RefreshCw,
    MapPin,
    CalendarDays,
    IndianRupee,
    X,
    CheckCircle
} from "lucide-react";

import API from "../services/api";
import Sidebar from "../components/Sidebar";

function AdminDashboard() {
    const [drives, setDrives] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showForm, setShowForm] = useState(false);

    const initialForm = {
        companyName: "",
        jobRole: "",
        description: "",
        package: "",
        location: "Hyderabad",
        eligibleBranches: "CSE, IT, ECE",
        graduationYear: "2027",
        minimumCGPA: "7",
        maximumBacklogs: "0",
        applicationDeadline: ""
    };

    const [form, setForm] = useState(initialForm);

    const fetchDrives = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/placement-drives");
            setDrives(response.data.drives || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load placement drives."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDrives();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const branches = form.eligibleBranches
                .split(",")
                .map((branch) => branch.trim().toUpperCase())
                .filter(Boolean);

            const payload = {
                companyName: form.companyName.trim(),
                jobRole: form.jobRole.trim(),
                description: form.description.trim(),
                package: Number(form.package),
                location: form.location.trim(),
                eligibleBranches: branches,
                graduationYear: Number(form.graduationYear),
                minimumCGPA: Number(form.minimumCGPA),
                maximumBacklogs: Number(form.maximumBacklogs),
                applicationDeadline: new Date(
                    `${form.applicationDeadline}T23:59:00`
                ).toISOString()
            };

            await API.post("/placement-drives", payload);

            setSuccess("Placement drive created successfully!");
            setForm(initialForm);
            setShowForm(false);

            await fetchDrives();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create placement drive."
            );
        } finally {
            setSaving(false);
        }
    };

    const formatDate = (date) =>
        new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    return (
        <div className="app-layout">

            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <main className="dashboard-main">

                <header className="topbar">
                    <div className="topbar-left">
                        <button
                            className="menu-button"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Building2 size={21} />
                        </button>

                        <div>
                            <p className="breadcrumb">
                                ADMIN / MANAGEMENT
                            </p>
                            <h1>Admin Dashboard</h1>
                        </div>
                    </div>

                    <button
                        className="icon-button"
                        onClick={fetchDrives}
                        disabled={loading}
                    >
                        <RefreshCw size={18} />
                    </button>
                </header>

                <section className="welcome-banner">
                    <div className="welcome-content">
                        <span className="welcome-tag">
                            PLACEMENT OFFICER WORKSPACE
                        </span>

                        <h2>
                            Manage opportunities,
                            <br />
                            shape student futures.
                        </h2>

                        <p>
                            Create placement drives and manage recruitment
                            opportunities for students.
                        </p>

                        <button
                            className="primary-button"
                            onClick={() => {
                                setShowForm(true);
                                setError("");
                                setSuccess("");
                            }}
                        >
                            <Plus size={18} />
                            Create Placement Drive
                        </button>
                    </div>
                </section>

                {error && (
                    <div className="error-banner">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="success-banner">
                        <CheckCircle size={18} />
                        {success}
                    </div>
                )}

                <section className="drive-heading">
                    <div>
                        <span className="section-overline">
                            OPPORTUNITY MANAGEMENT
                        </span>
                        <h2>Placement Drives</h2>
                        <p>
                            {drives.length} open placement drives
                        </p>
                    </div>
                </section>

                {loading ? (
                    <div className="table-state">
                        Loading placement drives...
                    </div>
                ) : drives.length === 0 ? (
                    <div className="empty-state">
                        <Building2 size={35} />
                        <h3>No placement drives yet</h3>
                        <p>Create your first placement drive.</p>
                    </div>
                ) : (
                    <div className="drive-grid">
                        {drives.map((drive) => (
                            <article
                                className="drive-card"
                                key={drive._id}
                            >
                                <div className="drive-card-top">
                                    <div className="company-avatar">
                                        {drive.companyName
                                            ?.slice(0, 2)
                                            .toUpperCase()}
                                    </div>

                                    <span className="drive-status">
                                        {drive.status}
                                    </span>
                                </div>

                                <h3>{drive.companyName}</h3>
                                <p className="drive-role">
                                    {drive.jobRole}
                                </p>

                                <div className="drive-details">
                                    <span>
                                        <IndianRupee size={15} />
                                        {drive.package} LPA
                                    </span>

                                    <span>
                                        <MapPin size={15} />
                                        {drive.location || "Not specified"}
                                    </span>

                                    <span>
                                        <CalendarDays size={15} />
                                        Deadline: {formatDate(
                                            drive.applicationDeadline
                                        )}
                                    </span>

                                    <span>
                                        <BriefcaseBusiness size={15} />
                                        {drive.eligibleBranches?.join(", ") ||
                                            "All branches"}
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                {/* CREATE DRIVE MODAL */}
                {showForm && (
                    <div className="modal-overlay">
                        <div className="modal-content admin-drive-modal">

                            <div className="modal-header">
                                <div>
                                    <h2>Create Placement Drive</h2>
                                    <p>
                                        Enter company and eligibility details.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="icon-button"
                                    onClick={() => setShowForm(false)}
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form
                                className="admin-drive-form"
                                onSubmit={handleSubmit}
                            >
                                <label>Company Name</label>
                                <input
                                    name="companyName"
                                    value={form.companyName}
                                    onChange={handleChange}
                                    placeholder="e.g. Infosys"
                                    required
                                />

                                <label>Job Role</label>
                                <input
                                    name="jobRole"
                                    value={form.jobRole}
                                    onChange={handleChange}
                                    placeholder="e.g. Software Engineer"
                                    required
                                />

                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Describe the opportunity"
                                    rows={3}
                                />

                                <div className="admin-form-grid">
                                    <div>
                                        <label>Package (LPA)</label>
                                        <input
                                            type="number"
                                            name="package"
                                            value={form.package}
                                            onChange={handleChange}
                                            min="0"
                                            step="0.1"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label>Location</label>
                                        <input
                                            name="location"
                                            value={form.location}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div>
                                        <label>Graduation Year</label>
                                        <input
                                            type="number"
                                            name="graduationYear"
                                            value={form.graduationYear}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label>Minimum CGPA</label>
                                        <input
                                            type="number"
                                            name="minimumCGPA"
                                            value={form.minimumCGPA}
                                            onChange={handleChange}
                                            min="0"
                                            max="10"
                                            step="0.1"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label>Maximum Backlogs</label>
                                        <input
                                            type="number"
                                            name="maximumBacklogs"
                                            value={form.maximumBacklogs}
                                            onChange={handleChange}
                                            min="0"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label>Application Deadline</label>
                                        <input
                                            type="date"
                                            name="applicationDeadline"
                                            value={form.applicationDeadline}
                                            onChange={handleChange}
                                            min={new Date().toLocaleDateString("en-CA")}
                                            required
                                        />
                                    </div>
                                </div>

                                <label>Eligible Branches</label>
                                <input
                                    name="eligibleBranches"
                                    value={form.eligibleBranches}
                                    onChange={handleChange}
                                    placeholder="CSE, IT, ECE"
                                />

                                <p className="form-hint">
                                    Separate branch names using commas.
                                    Leave blank to allow all branches.
                                </p>

                                <div className="admin-form-actions">
                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={() => setShowForm(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="primary-button"
                                        disabled={saving}
                                    >
                                        {saving
                                            ? "Creating..."
                                            : "Create Drive"}
                                    </button>
                                </div>
                            </form>

                        </div>
                    </div>
                )}

            </main>
        </div>
    );
}

export default AdminDashboard;
