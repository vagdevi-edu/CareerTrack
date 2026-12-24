
import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Plus,
    Search,
    RefreshCw,
    CalendarDays,
    Clock3,
    MapPin,
    Video,
    Phone,
    Pencil,
    Trash2,
    ExternalLink,
    ClipboardList,
    Menu,
    Users
} from "lucide-react";

import API from "../services/api";
import Sidebar from "../components/Sidebar";
import InterviewForm from "../components/InterviewForm";
import { useAuth } from "../context/AuthContext";

function Interviews() {
    const { user } = useAuth();
    const isAdmin = user?.role === "admin";

    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [formOpen, setFormOpen] = useState(false);
    const [selectedInterview, setSelectedInterview] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const fetchInterviews = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const endpoint = isAdmin
                ? "/interviews"
                : "/interviews/my-interviews";

            const response = await API.get(endpoint);
            setInterviews(response.data.data || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load interviews."
            );
        } finally {
            setLoading(false);
        }
    }, [isAdmin]);

    useEffect(() => {
        fetchInterviews();
    }, [fetchInterviews]);

    const filteredInterviews = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();

        return interviews
            .filter(interview => {
                const matchesSearch =
                    (interview.companyName || "").toLowerCase().includes(search) ||
                    (interview.jobRole || "").toLowerCase().includes(search) ||
                    (interview.round || "").toLowerCase().includes(search) ||
                    (interview.student?.fullName || "").toLowerCase().includes(search);

                const matchesStatus =
                    statusFilter === "All" ||
                    interview.status === statusFilter;

                return matchesSearch && matchesStatus;
            })
            .sort((a, b) =>
                new Date(a.interviewDate) - new Date(b.interviewDate)
            );
    }, [interviews, searchTerm, statusFilter]);

    const counts = {
        total: interviews.length,
        scheduled: interviews.filter(item => item.status === "Scheduled").length,
        completed: interviews.filter(item => item.status === "Completed").length,
        rescheduled: interviews.filter(item => item.status === "Rescheduled").length,
        cancelled: interviews.filter(item => item.status === "Cancelled").length
    };

    const openAddForm = () => {
        setSelectedInterview(null);
        setFormOpen(true);
    };

    const openEditForm = interview => {
        setSelectedInterview(interview);
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setSelectedInterview(null);
    };

    const handleDelete = async id => {
        if (!window.confirm("Delete this interview schedule?")) return;

        try {
            setDeletingId(id);
            setError("");
            await API.delete(`/interviews/${id}`);
            await fetchInterviews();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete interview."
            );
        } finally {
            setDeletingId(null);
        }
    };

    const formatDate = date => {
        if (!date) return "Date unavailable";

        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) {
            return "Date unavailable";
        }

        return parsed.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const getModeIcon = mode => {
        if (mode === "Online") return <Video size={15} />;
        if (mode === "Phone") return <Phone size={15} />;
        return <MapPin size={15} />;
    };

    return (
        <div className="app-layout">

            <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <main className="dashboard-main">

                {/* HEADER */}
                <header className="topbar">
                    <div className="topbar-left">
                        <button
                            className="menu-button"
                            onClick={() => setIsSidebarOpen(true)}
                            aria-label="Open navigation"
                        >
                            <Menu size={22} />
                        </button>

                        <div>
                            <p className="breadcrumb">
                                WORKSPACE / INTERVIEWS
                            </p>
                            <h1>
                                {isAdmin
                                    ? "Interview Management"
                                    : "My Interview Schedule"}
                            </h1>
                        </div>
                    </div>

                    <div className="topbar-right">
                        <button
                            className="icon-button"
                            onClick={fetchInterviews}
                            disabled={loading}
                            aria-label="Refresh interviews"
                        >
                            <RefreshCw
                                size={18}
                                className={loading ? "spin" : ""}
                            />
                        </button>
                    </div>
                </header>

                <div className="interviews-page">

                    {/* INTRODUCTION */}
                    <section className="interviews-header">
                        <div>
                            <span className="section-overline">
                                {isAdmin
                                    ? "PLACEMENT ADMINISTRATION"
                                    : "CAREER PREPARATION"}
                            </span>

                            <h2>
                                {isAdmin
                                    ? "Manage interview schedules."
                                    : "Stay interview-ready."}
                            </h2>

                            <p>
                                {isAdmin
                                    ? "Schedule and manage interviews for student applicants."
                                    : "View your published interview schedules and prepare with confidence."}
                            </p>
                        </div>

                        {isAdmin && (
                            <button
                                className="primary-button"
                                onClick={openAddForm}
                            >
                                <Plus size={18} />
                                Schedule Interview
                            </button>
                        )}
                    </section>

                    {error && (
                        <div className="error-banner">
                            {error}
                            <button onClick={fetchInterviews}>
                                Retry
                            </button>
                        </div>
                    )}

                    {/* STATISTICS */}
                    <section className="interview-stats">

                        <div className="interview-stat-card">
                            <CalendarDays size={22} />
                            <div>
                                <span>Total Interviews</span>
                                <h2>{counts.total}</h2>
                            </div>
                        </div>

                        <div className="interview-stat-card">
                            <Clock3 size={22} />
                            <div>
                                <span>Scheduled</span>
                                <h2>{counts.scheduled}</h2>
                            </div>
                        </div>

                        <div className="interview-stat-card">
                            <ClipboardList size={22} />
                            <div>
                                <span>Completed</span>
                                <h2>{counts.completed}</h2>
                            </div>
                        </div>

                        <div className="interview-stat-card">
                            <CalendarDays size={22} />
                            <div>
                                <span>Rescheduled</span>
                                <h2>{counts.rescheduled}</h2>
                            </div>
                        </div>

                    </section>

                    {/* INTERVIEW LIST */}
                    <section className="interview-content">

                        <div className="interview-toolbar">
                            <div className="search-box">
                                <Search size={17} />
                                <input
                                    type="text"
                                    placeholder="Search company, role or round..."
                                    value={searchTerm}
                                    onChange={event =>
                                        setSearchTerm(event.target.value)
                                    }
                                />
                            </div>

                            <select
                                className="filter-select"
                                value={statusFilter}
                                onChange={event =>
                                    setStatusFilter(event.target.value)
                                }
                            >
                                <option value="All">All statuses</option>
                                <option value="Scheduled">Scheduled</option>
                                <option value="Completed">Completed</option>
                                <option value="Rescheduled">Rescheduled</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>

                        <div className="interview-list-heading">
                            <div>
                                <h2>
                                    {isAdmin
                                        ? "All Interviews"
                                        : "Your Interviews"}
                                </h2>
                                <p>
                                    {filteredInterviews.length} matching interview(s)
                                </p>
                            </div>
                        </div>

                        {loading ? (
                            <div className="interview-empty">
                                <RefreshCw className="spin" size={25} />
                                <p>Loading interviews...</p>
                            </div>
                        ) : filteredInterviews.length === 0 ? (
                            <div className="interview-empty">
                                <CalendarDays size={38} />

                                <h3>
                                    {interviews.length === 0
                                        ? "No interviews scheduled yet"
                                        : "No matching interviews"}
                                </h3>

                                <p>
                                    {interviews.length === 0
                                        ? isAdmin
                                            ? "Schedule an interview for a student applicant."
                                            : "Your placement officer will publish your interview schedule here."
                                        : "Try changing your search or status filter."}
                                </p>

                                {isAdmin && interviews.length === 0 && (
                                    <button
                                        className="primary-button"
                                        onClick={openAddForm}
                                    >
                                        <Plus size={17} />
                                        Schedule Interview
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="interview-list">

                                {filteredInterviews.map(interview => (
                                    <article
                                        className="interview-card"
                                        key={interview._id}
                                    >

                                        <div className="interview-date-block">
                                            <CalendarDays size={21} />

                                            <strong>
                                                {new Date(interview.interviewDate)
                                                    .toLocaleDateString("en-IN", {
                                                        day: "2-digit"
                                                    })}
                                            </strong>

                                            <span>
                                                {new Date(interview.interviewDate)
                                                    .toLocaleDateString("en-US", {
                                                        month: "short"
                                                    })}
                                            </span>
                                        </div>

                                        <div className="interview-details">

                                            <div className="interview-title-row">
                                                <div>
                                                    <h3>{interview.companyName}</h3>
                                                    <p>{interview.jobRole}</p>

                                                    {isAdmin && (
                                                        <p>
                                                            <Users size={13} />
                                                            {" "}
                                                            {interview.student?.fullName || "Student"}
                                                        </p>
                                                    )}
                                                </div>

                                                <span
                                                    className={`interview-status ${(interview.status || "Scheduled").toLowerCase()}`}
                                                >
                                                    {interview.status}
                                                </span>
                                            </div>

                                            <div className="interview-meta">
                                                <span>
                                                    <ClipboardList size={14} />
                                                    {interview.round}
                                                </span>

                                                <span>
                                                    <Clock3 size={14} />
                                                    {interview.interviewTime}
                                                </span>

                                                <span>
                                                    {getModeIcon(interview.mode)}
                                                    {interview.mode}
                                                </span>

                                                <span>
                                                    <CalendarDays size={14} />
                                                    {formatDate(interview.interviewDate)}
                                                </span>
                                            </div>

                                            {interview.mode === "Online" &&
                                                interview.meetingLink && (
                                                    <a
                                                        className="meeting-link"
                                                        href={interview.meetingLink}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        Join Meeting
                                                        <ExternalLink size={13} />
                                                    </a>
                                                )}

                                            {interview.mode === "Offline" &&
                                                interview.location && (
                                                    <span className="meeting-link">
                                                        <MapPin size={13} />
                                                        {interview.location}
                                                    </span>
                                                )}

                                            {interview.notes && (
                                                <p className="interview-notes">
                                                    {interview.notes}
                                                </p>
                                            )}

                                        </div>

                                        {isAdmin && (
                                            <div className="interview-actions">
                                                <button
                                                    className="edit-action"
                                                    onClick={() => openEditForm(interview)}
                                                    title="Edit interview"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    className="delete-action"
                                                    onClick={() => handleDelete(interview._id)}
                                                    disabled={deletingId === interview._id}
                                                    title="Delete interview"
                                                >
                                                    {deletingId === interview._id
                                                        ? <RefreshCw size={16} className="spin" />
                                                        : <Trash2 size={16} />}
                                                </button>
                                            </div>
                                        )}

                                    </article>
                                ))}

                            </div>
                        )}

                    </section>

                    <footer className="dashboard-footer">
                        <p>
                            © {new Date().getFullYear()} CareerTrack.
                            Built to support your career journey.
                        </p>
                        <span>Track. Prepare. Succeed.</span>
                    </footer>

                    {isAdmin && (
                        <InterviewForm
                            isOpen={formOpen}
                            onClose={closeForm}
                            onSuccess={fetchInterviews}
                            interview={selectedInterview}
                        />
                    )}

                </div>
            </main>
        </div>
    );
}

export default Interviews;
