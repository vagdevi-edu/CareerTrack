
import { useEffect, useState } from "react";
import {
    BriefcaseBusiness,
    MapPin,
    IndianRupee,
    CalendarDays,
    CheckCircle,
    XCircle,
    Send,
    RefreshCw
} from "lucide-react";

import API from "../services/api";
import Sidebar from "../components/Sidebar";

function PlacementDrives() {
    const [drives, setDrives] = useState([]);
    const [eligibility, setEligibility] = useState({});
    const [applied, setApplied] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [processing, setProcessing] = useState(null);

    const fetchDrives = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/placement-drives");

            setDrives(response.data.drives || []);

            // Load eligibility for each drive
            const results = await Promise.all(
                (response.data.drives || []).map(async (drive) => {
                    try {
                        const result = await API.get(
                            `/placement-drives/${drive._id}/eligibility`
                        );

                        return [drive._id, result.data];
                    } catch {
                        return [
                            drive._id,
                            {
                                eligible: false,
                                reasons: ["Unable to check eligibility."]
                            }
                        ];
                    }
                })
            );

            setEligibility(Object.fromEntries(results));

            // Load existing applications
            const applicationsResponse = await API.get(
                "/placement-applications/my-applications"
            );

            const appliedMap = {};

            (applicationsResponse.data.applications || []).forEach(
                (application) => {
                    appliedMap[application.placementDrive?._id] = true;
                }
            );

            setApplied(appliedMap);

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

    const handleApply = async (driveId) => {
        try {
            setProcessing(driveId);
            setMessage("");
            setError("");

            await API.post("/placement-applications/apply", {
                driveId
            });

            setApplied((previous) => ({
                ...previous,
                [driveId]: true
            }));

            setMessage("Application submitted successfully!");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to submit application."
            );
        } finally {
            setProcessing(null);
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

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
                            <BriefcaseBusiness size={21} />
                        </button>

                        <div>
                            <p className="breadcrumb">
                                STUDENT / OPPORTUNITIES
                            </p>
                            <h1>Placement Drives</h1>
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
                            <BriefcaseBusiness size={15} />
                            YOUR NEXT OPPORTUNITY
                        </span>

                        <h2>
                            Discover opportunities,
                            <br />
                            build your future.
                        </h2>

                        <p>
                            Explore placement drives and apply for
                            opportunities that match your profile.
                        </p>
                    </div>
                </section>

                {error && (
                    <div className="error-banner">
                        <XCircle size={18} />
                        {error}
                    </div>
                )}

                {message && (
                    <div className="success-banner">
                        <CheckCircle size={18} />
                        {message}
                    </div>
                )}

                <div className="drive-heading">
                    <div>
                        <span className="section-overline">
                            AVAILABLE OPPORTUNITIES
                        </span>
                        <h2>Explore Placement Drives</h2>
                        <p>{drives.length} open opportunities available</p>
                    </div>
                </div>

                {loading ? (
                    <div className="table-state">
                        <RefreshCw className="spin" size={25} />
                        <p>Loading placement drives...</p>
                    </div>
                ) : drives.length === 0 ? (
                    <div className="empty-state">
                        <BriefcaseBusiness size={35} />
                        <h3>No open placement drives</h3>
                        <p>Check again later for new opportunities.</p>
                    </div>
                ) : (
                    <section className="drive-grid">
                        {drives.map((drive) => {
                            const check = eligibility[drive._id];
                            const isEligible = check?.eligible;
                            const hasApplied = applied[drive._id];

                            return (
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
                                    </div>

                                    <div className="eligibility-box">
                                        {check ? (
                                            isEligible ? (
                                                <span className="eligible-text">
                                                    <CheckCircle size={16} />
                                                    You are eligible
                                                </span>
                                            ) : (
                                                <div className="not-eligible-text">
                                                    <XCircle size={16} />
                                                    <span>
                                                        Not eligible
                                                        <small>
                                                            {check.reasons?.join(" ")}
                                                        </small>
                                                    </span>
                                                </div>
                                            )
                                        ) : (
                                            <span>Checking eligibility...</span>
                                        )}
                                    </div>

                                    <button
                                        className="primary-button drive-apply-button"
                                        disabled={
                                            !isEligible ||
                                            hasApplied ||
                                            processing === drive._id
                                        }
                                        onClick={() => handleApply(drive._id)}
                                    >
                                        {processing === drive._id ? (
                                            "Applying..."
                                        ) : hasApplied ? (
                                            "Already Applied"
                                        ) : (
                                            <>
                                                <Send size={16} />
                                                Apply Now
                                            </>
                                        )}
                                    </button>
                                </article>
                            );
                        })}
                    </section>
                )}

            </main>
        </div>
    );
}

export default PlacementDrives;
