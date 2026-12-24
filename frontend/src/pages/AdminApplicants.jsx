
import { useEffect, useState } from "react";
import {
    Users,
    RefreshCw,
    LayoutDashboard,
    Building2,
    ArrowLeft
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import API from "../services/api";

const statuses = [
    "Applied",
    "Assessment",
    "Interview",
    "Selected",
    "Rejected"
];

function AdminApplicants() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updating, setUpdating] = useState("");

    const navigate = useNavigate();

    const fetchApplicants = async () => {
        try {
            setLoading(true);
            const response = await API.get("/placement-applications/all");
            setApplications(response.data.applications || []);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load applicants."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplicants();
    }, []);

    const updateStatus = async (id, status) => {
        try {
            setUpdating(id);
            await API.put(
                `/placement-applications/${id}/status`,
                { status }
            );
            await fetchApplicants();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update application status."
            );
        } finally {
            setUpdating("");
        }
    };

    return (
        <div className="app-layout">
            <Sidebar />

            <main className="dashboard-main">

                {/* HEADER */}
                <header className="topbar">
                    <div>
                        <h2>Applicants Management</h2>
                        <p>Placement Administration Portal</p>
                    </div>

                    <button
                        className="primary-button"
                        onClick={fetchApplicants}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </header>

                {/* PAGE NAVIGATION */}
                <div className="admin-page-navigation">

                    <button
                        onClick={() => navigate("/admin/drives")}
                    >
                        <ArrowLeft size={17} />
                        Back to Admin Dashboard
                    </button>

                    <NavLink to="/admin/drives">
                        <LayoutDashboard size={17} />
                        Admin Dashboard
                    </NavLink>

                    <NavLink to="/admin/drives">
                        <Building2 size={17} />
                        Placement Drives
                    </NavLink>

                </div>

                {/* WELCOME SECTION */}
                <section className="welcome-banner">
                    <h1>Student Applicants</h1>
                    <p>
                        Review student applications and manage
                        recruitment progress from one place.
                    </p>
                </section>

                {/* APPLICANTS HEADING */}
                <section className="drive-heading">
                    <h2>
                        <Users size={21} />
                        All Applicants ({applications.length})
                    </h2>
                </section>

                {error && (
                    <div className="error-banner">{error}</div>
                )}

                {/* APPLICANTS LIST */}
                {loading ? (
                    <p>Loading applicants...</p>
                ) : applications.length === 0 ? (
                    <div className="empty-state">
                        <Users size={35} />
                        <h3>No applications yet</h3>
                        <p>
                            Student applications will appear here
                            when they apply for placement drives.
                        </p>
                    </div>
                ) : (
                    <div className="admin-applicants-list">

                        {applications.map((app) => (
                            <article
                                className="admin-applicant-card"
                                key={app._id}
                            >
                                <div className="applicant-information">
                                    <h3>
                                        {app.student?.fullName ||
                                            "Unknown Student"}
                                    </h3>

                                    <p>
                                        {app.student?.email || "No email"}
                                    </p>

                                    <p>
                                        {app.student?.branch || "N/A"} |
                                        Batch {app.student?.graduationYear || "N/A"} |
                                        CGPA {app.student?.cgpa ?? "N/A"}
                                    </p>

                                    <p>
                                        <strong>
                                            {app.placementDrive?.companyName ||
                                                "Unknown Company"}
                                        </strong>
                                        {" — "}
                                        {app.placementDrive?.jobRole ||
                                            "Unknown Role"}
                                    </p>

                                    <small>
                                        Applied:{" "}
                                        {app.appliedAt
                                            ? new Date(
                                                app.appliedAt
                                            ).toLocaleDateString()
                                            : "N/A"}
                                    </small>
                                </div>

                                <div className="applicant-status-control">
                                    <label>Application Status</label>

                                    <select
                                        value={app.status}
                                        disabled={updating === app._id}
                                        onChange={(e) =>
                                            updateStatus(
                                                app._id,
                                                e.target.value
                                            )
                                        }
                                    >
                                        {statuses.map((status) => (
                                            <option
                                                key={status}
                                                value={status}
                                            >
                                                {status}
                                            </option>
                                        ))}
                                    </select>

                                    {updating === app._id && (
                                        <small>Updating...</small>
                                    )}
                                </div>
                            </article>
                        ))}

                    </div>
                )}

            </main>
        </div>
    );
}

export default AdminApplicants;
