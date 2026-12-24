
import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

import {
    Menu,
    Search,
    RefreshCw,
    Plus,
    BriefcaseBusiness,
    CalendarDays,
    Trophy,
    XCircle,
    Activity,
    MapPin,
    TrendingUp,
    Clock3,
    Users,
    ArrowUpRight,
    GraduationCap,
    Pencil,
    Trash2,
    SlidersHorizontal,
    RotateCcw
} from "lucide-react";

import {
    Area,
    AreaChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";

import API from "../services/api";
import Sidebar from "../components/Sidebar";
import ApplicationForm from "../components/ApplicationForm";

const STATUS_COLORS = {
    Applied: "#8bf0a5",
    Assessment: "#69b9ff",
    Interview: "#c5a3ff",
    Selected: "#f5ce72",
    Rejected: "#ff8585"
};

function Dashboard() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [sortOrder, setSortOrder] = useState("newest");
    const [minPackage, setMinPackage] = useState("");
    const [maxPackage, setMaxPackage] = useState("");

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [selectedApplication, setSelectedApplication] = useState(null);
    const [isDeleteLoading, setIsDeleteLoading] = useState(null);

    // FETCH APPLICATIONS
    const fetchApplications = useCallback(async (showRefresh = false) => {
        try {
            if (showRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await API.get("/applications");
            setApplications(response.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load applications. Please check your backend server."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchApplications();
    }, [fetchApplications]);

    // STATISTICS
    const stats = useMemo(() => ({
        total: applications.length,
        active: applications.filter(app =>
            ["Applied", "Assessment", "Interview"].includes(app.status)
        ).length,
        interview: applications.filter(
            app => app.status === "Interview"
        ).length,
        selected: applications.filter(
            app => app.status === "Selected"
        ).length,
        rejected: applications.filter(
            app => app.status === "Rejected"
        ).length
    }), [applications]);

    // SEARCH, FILTER AND SORT
    const filteredApplications = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();

        const minimum = minPackage === "" ? null : Number(minPackage);
        const maximum = maxPackage === "" ? null : Number(maxPackage);

        return applications
            .filter(app => {
                const matchesSearch =
                    (app.companyName || "").toLowerCase().includes(search) ||
                    (app.jobRole || "").toLowerCase().includes(search) ||
                    (app.location || "").toLowerCase().includes(search);

                const matchesStatus =
                    statusFilter === "All" ||
                    app.status === statusFilter;

                const packageValue =
                    app.package === undefined ||
                    app.package === null ||
                    app.package === ""
                        ? null
                        : Number(app.package);

                const matchesMin =
                    minimum === null ||
                    (packageValue !== null && packageValue >= minimum);

                const matchesMax =
                    maximum === null ||
                    (packageValue !== null && packageValue <= maximum);

                return (
                    matchesSearch &&
                    matchesStatus &&
                    matchesMin &&
                    matchesMax
                );
            })
            .sort((a, b) => {
                const dateA = new Date(
                    a.appliedDate || a.createdAt || 0
                ).getTime();

                const dateB = new Date(
                    b.appliedDate || b.createdAt || 0
                ).getTime();

                return sortOrder === "newest"
                    ? dateB - dateA
                    : dateA - dateB;
            });
    }, [
        applications,
        searchTerm,
        statusFilter,
        sortOrder,
        minPackage,
        maxPackage
    ]);

    const recentApplications = filteredApplications.slice(0, 6);

    const hasActiveFilters =
        searchTerm !== "" ||
        statusFilter !== "All" ||
        sortOrder !== "newest" ||
        minPackage !== "" ||
        maxPackage !== "";

    const resetFilters = () => {
        setSearchTerm("");
        setStatusFilter("All");
        setSortOrder("newest");
        setMinPackage("");
        setMaxPackage("");
    };

    // CHART DATA
    const statusData = useMemo(() => {
        return Object.entries(STATUS_COLORS)
            .map(([name, color]) => ({
                name,
                color,
                value: applications.filter(
                    app => app.status === name
                ).length
            }))
            .filter(item => item.value > 0);
    }, [applications]);

    const monthlyData = useMemo(() => {
        const months = [];

        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setDate(1);
            date.setMonth(date.getMonth() - i);

            months.push({
                month: date.toLocaleString("en-US", {
                    month: "short"
                }),
                year: date.getFullYear(),
                count: 0
            });
        }

        applications.forEach(app => {
            const date = new Date(
                app.appliedDate || app.createdAt
            );

            if (Number.isNaN(date.getTime())) return;

            const month = date.toLocaleString("en-US", {
                month: "short"
            });

            const matchingMonth = months.find(item =>
                item.month === month &&
                item.year === date.getFullYear()
            );

            if (matchingMonth) {
                matchingMonth.count++;
            }
        });

        return months;
    }, [applications]);

    // FORM HANDLERS
    const openApplicationForm = () => {
        setSelectedApplication(null);
        setIsFormOpen(true);
    };

    const handleEdit = application => {
        setSelectedApplication(application);
        setIsFormOpen(true);
    };

    const closeApplicationForm = () => {
        setIsFormOpen(false);
        setSelectedApplication(null);
    };

    // DELETE APPLICATION
    const handleDelete = async id => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this application? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            setIsDeleteLoading(id);
            setError("");

            await API.delete(`/applications/${id}`);
            await fetchApplications(true);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete application. Please try again."
            );
        } finally {
            setIsDeleteLoading(null);
        }
    };

    // FORMAT HELPERS
    const formatDate = date => {
        if (!date) return "—";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "—";

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatPackage = value => {
        if (value === undefined || value === null || value === "") {
            return "Not specified";
        }

        return `${Number(value).toLocaleString("en-IN")} LPA`;
    };

    const getInitials = company => {
        return (company || "?")
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map(word => word[0].toUpperCase())
            .join("");
    };

    const statCards = [
        {
            title: "Total Applications",
            count: stats.total,
            icon: BriefcaseBusiness,
            color: "green",
            description: "All tracked opportunities"
        },
        {
            title: "Active Applications",
            count: stats.active,
            icon: Activity,
            color: "blue",
            description: "Awaiting an outcome"
        },
        {
            title: "Interviews",
            count: stats.interview,
            icon: CalendarDays,
            color: "purple",
            description: "Interview stage"
        },
        {
            title: "Offers Received",
            count: stats.selected,
            icon: Trophy,
            color: "yellow",
            description: "Successfully selected"
        }
    ];

    return (
        <div className="app-layout">

            <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <main className="dashboard-main" id="dashboard">

                {/* TOPBAR */}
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
                                WORKSPACE / OVERVIEW
                            </p>
                            <h1>Dashboard</h1>
                        </div>
                    </div>

                    <div className="topbar-right">
                        <span className="live-indicator">
                            <span />
                            Live dashboard
                        </span>

                        <button
                            className="icon-button"
                            onClick={() => fetchApplications(true)}
                            disabled={refreshing}
                            aria-label="Refresh applications"
                        >
                            <RefreshCw
                                size={18}
                                className={refreshing ? "spin" : ""}
                            />
                        </button>
                    </div>
                </header>

                {/* WELCOME BANNER */}
                <section className="welcome-banner">
                    <div className="welcome-content">
                        <span className="welcome-tag">
                            <GraduationCap size={15} />
                            YOUR CAREER COMMAND CENTER
                        </span>

                        <h2>
                            Build your future,
                            <br />
                            one opportunity at a time.
                        </h2>

                        <p>
                            Keep every application organized, monitor your
                            progress and move closer to your dream career.
                        </p>

                        <button
                            type="button"
                            className="primary-button"
                            onClick={openApplicationForm}
                        >
                            <Plus size={19} />
                            Add Application
                        </button>
                    </div>

                    <div className="welcome-decoration">
                        <div className="decoration-circle circle-one" />
                        <div className="decoration-circle circle-two" />
                    </div>
                </section>

                {/* ERROR */}
                {error && (
                    <div className="error-banner">
                        <XCircle size={19} />
                        <span>{error}</span>
                        <button onClick={() => fetchApplications()}>
                            Retry
                        </button>
                    </div>
                )}

                {/* STATISTICS */}
                <section className="stats-grid">
                    {statCards.map((card, index) => {
                        const Icon = card.icon;

                        return (
                            <motion.div
                                className="stat-card"
                                key={card.title}
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.08 }}
                                whileHover={{ y: -4 }}
                            >
                                <div className="stat-info">
                                    <p>{card.title}</p>
                                    <h2>{loading ? "—" : card.count}</h2>
                                    <span>{card.description}</span>
                                </div>

                                <div className={`stat-icon ${card.color}`}>
                                    <Icon size={23} />
                                </div>
                            </motion.div>
                        );
                    })}
                </section>

                {/* ANALYTICS */}
                <section className="analytics-grid">

                    <div className="content-card activity-card">
                        <div className="section-heading">
                            <div>
                                <span className="section-overline">
                                    APPLICATION TRENDS
                                </span>
                                <h2>Application Activity</h2>
                                <p>
                                    Your application activity over six months.
                                </p>
                            </div>

                            <span className="chart-icon">
                                <TrendingUp size={19} />
                            </span>
                        </div>

                        <div className="chart-container">
                            {loading ? (
                                <div className="chart-empty">
                                    Loading activity...
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={monthlyData}>
                                        <defs>
                                            <linearGradient
                                                id="activityGradient"
                                                x1="0"
                                                y1="0"
                                                x2="0"
                                                y2="1"
                                            >
                                                <stop
                                                    offset="0%"
                                                    stopColor="#8bf0a5"
                                                    stopOpacity={0.3}
                                                />
                                                <stop
                                                    offset="95%"
                                                    stopColor="#8bf0a5"
                                                    stopOpacity={0}
                                                />
                                            </linearGradient>
                                        </defs>

                                        <CartesianGrid
                                            stroke="rgba(255,255,255,0.06)"
                                            vertical={false}
                                        />

                                        <XAxis
                                            dataKey="month"
                                            stroke="#718d79"
                                            tickLine={false}
                                            axisLine={false}
                                        />

                                        <YAxis
                                            allowDecimals={false}
                                            stroke="#718d79"
                                            tickLine={false}
                                            axisLine={false}
                                            width={30}
                                        />

                                        <Tooltip
                                            contentStyle={{
                                                background: "#142c1d",
                                                border: "1px solid #31583d",
                                                borderRadius: "10px",
                                                color: "#edf7ef"
                                            }}
                                        />

                                        <Area
                                            type="monotone"
                                            dataKey="count"
                                            stroke="#8bf0a5"
                                            strokeWidth={3}
                                            fill="url(#activityGradient)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>

                    <div className="content-card status-card">
                        <div className="section-heading">
                            <div>
                                <span className="section-overline">
                                    YOUR PROGRESS
                                </span>
                                <h2>Application Status</h2>
                                <p>
                                    How your opportunities are progressing.
                                </p>
                            </div>
                        </div>

                        <div className="status-chart">
                            {loading ? (
                                <div className="chart-empty">
                                    Loading status...
                                </div>
                            ) : statusData.length === 0 ? (
                                <div className="chart-empty">
                                    No applications yet.
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={statusData}
                                            dataKey="value"
                                            nameKey="name"
                                            innerRadius={58}
                                            outerRadius={85}
                                            paddingAngle={4}
                                            stroke="none"
                                        >
                                            {statusData.map(item => (
                                                <Cell
                                                    key={item.name}
                                                    fill={item.color}
                                                />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            )}
                        </div>

                        <div className="status-legend">
                            {Object.entries(STATUS_COLORS).map(
                                ([status, color]) => (
                                    <div
                                        className="legend-item"
                                        key={status}
                                    >
                                        <span
                                            className="legend-dot"
                                            style={{ background: color }}
                                        />
                                        <span>{status}</span>
                                        <strong>
                                            {
                                                applications.filter(
                                                    app => app.status === status
                                                ).length
                                            }
                                        </strong>
                                    </div>
                                )
                            )}
                        </div>
                    </div>

                </section>

                {/* APPLICATIONS */}
                <section
                    className="content-card applications-section"
                    id="applications"
                >
                    <div className="applications-heading">
                        <div>
                            <span className="section-overline">
                                PLACEMENT TRACKER
                            </span>
                            <h2>Recent Applications</h2>
                            <p>
                                Manage and monitor your latest job opportunities.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="primary-button"
                            onClick={openApplicationForm}
                        >
                            <Plus size={18} />
                            Add Application
                        </button>
                    </div>

                    {/* ADVANCED FILTERS */}
                    <div className="advanced-filters">

                        <div className="table-toolbar">
                            <div className="search-box">
                                <Search size={17} />
                                <input
                                    type="text"
                                    placeholder="Search company, role or location..."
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
                                aria-label="Filter by application status"
                            >
                                <option value="All">All statuses</option>
                                <option value="Applied">Applied</option>
                                <option value="Assessment">Assessment</option>
                                <option value="Interview">Interview</option>
                                <option value="Selected">Selected</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                        </div>

                        <div className="filter-details">

                            <label className="filter-field">
                                <span>
                                    <SlidersHorizontal size={14} />
                                    Sort by
                                </span>

                                <select
                                    className="filter-select"
                                    value={sortOrder}
                                    onChange={event =>
                                        setSortOrder(event.target.value)
                                    }
                                >
                                    <option value="newest">Newest first</option>
                                    <option value="oldest">Oldest first</option>
                                </select>
                            </label>

                            <label className="filter-field">
                                <span>Minimum package (LPA)</span>
                                <input
                                    type="number"
                                    className="filter-input"
                                    placeholder="0"
                                    min="0"
                                    value={minPackage}
                                    onChange={event =>
                                        setMinPackage(event.target.value)
                                    }
                                />
                            </label>

                            <label className="filter-field">
                                <span>Maximum package (LPA)</span>
                                <input
                                    type="number"
                                    className="filter-input"
                                    placeholder="No limit"
                                    min="0"
                                    value={maxPackage}
                                    onChange={event =>
                                        setMaxPackage(event.target.value)
                                    }
                                />
                            </label>

                            <button
                                type="button"
                                className="reset-filters-button"
                                onClick={resetFilters}
                                disabled={!hasActiveFilters}
                            >
                                <RotateCcw size={15} />
                                Reset filters
                            </button>

                        </div>

                        <div className="filter-summary">
                            <span>
                                Showing <strong>{filteredApplications.length}</strong>{" "}
                                of <strong>{applications.length}</strong> applications
                            </span>

                            {hasActiveFilters && (
                                <span className="active-filter-label">
                                    Filters applied
                                </span>
                            )}
                        </div>

                    </div>

                    {/* TABLE */}
                    {loading ? (
                        <div className="table-state">
                            <RefreshCw className="spin" size={24} />
                            <p>Loading your applications...</p>
                        </div>
                    ) : recentApplications.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">
                                <BriefcaseBusiness size={30} />
                            </div>

                            <h3>
                                {applications.length === 0
                                    ? "Your journey starts here"
                                    : "No matching applications"}
                            </h3>

                            <p>
                                {applications.length === 0
                                    ? "Add your first job application to start tracking your placement journey."
                                    : "Try changing your search or filters."}
                            </p>

                            {applications.length === 0 ? (
                                <button
                                    type="button"
                                    className="primary-button"
                                    onClick={openApplicationForm}
                                >
                                    <Plus size={18} />
                                    Add First Application
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={resetFilters}
                                >
                                    <RotateCcw size={16} />
                                    Clear Filters
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="applications-table">
                                <thead>
                                    <tr>
                                        <th>COMPANY / ROLE</th>
                                        <th>LOCATION</th>
                                        <th>PACKAGE</th>
                                        <th>APPLIED DATE</th>
                                        <th>STATUS</th>
                                        <th>ACTIONS</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {recentApplications.map(app => (
                                        <tr key={app._id}>
                                            <td>
                                                <div className="company-cell">
                                                    <div className="company-avatar">
                                                        {getInitials(app.companyName)}
                                                    </div>
                                                    <div>
                                                        <strong>{app.companyName}</strong>
                                                        <span>{app.jobRole}</span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="location-cell">
                                                    <MapPin size={13} />
                                                    {app.location || "Not specified"}
                                                </span>
                                            </td>

                                            <td>{formatPackage(app.package)}</td>

                                            <td>
                                                {formatDate(
                                                    app.appliedDate || app.createdAt
                                                )}
                                            </td>

                                            <td>
                                                <span
                                                    className={`status-badge ${(app.status || "Applied").toLowerCase()}`}
                                                >
                                                    <span />
                                                    {app.status || "Applied"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="action-buttons">
                                                    <button
                                                        type="button"
                                                        className="edit-action"
                                                        onClick={() => handleEdit(app)}
                                                        title="Edit application"
                                                        aria-label={`Edit ${app.companyName}`}
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="delete-action"
                                                        onClick={() => handleDelete(app._id)}
                                                        disabled={isDeleteLoading === app._id}
                                                        title="Delete application"
                                                        aria-label={`Delete ${app.companyName}`}
                                                    >
                                                        {isDeleteLoading === app._id
                                                            ? <RefreshCw size={16} className="spin" />
                                                            : <Trash2 size={16} />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {filteredApplications.length > 6 && (
                        <p className="table-note">
                            Showing the first 6 of {filteredApplications.length} matching applications.
                        </p>
                    )}

                </section>

                {/* INSIGHTS */}
                <section className="insights-grid">
                    <div className="insight-card">
                        <div className="insight-icon">
                            <Clock3 size={21} />
                        </div>
                        <div>
                            <h3>Stay Consistent</h3>
                            <p>
                                Keep your application statuses updated as you
                                move through each recruitment stage.
                            </p>
                        </div>
                    </div>

                    <div className="insight-card">
                        <div className="insight-icon">
                            <Users size={21} />
                        </div>
                        <div>
                            <h3>Be Prepared</h3>
                            <p>
                                Keep track of interviews and prepare for every
                                opportunity with confidence.
                            </p>
                        </div>
                    </div>

                    <div className="insight-card">
                        <div className="insight-icon">
                            <ArrowUpRight size={21} />
                        </div>
                        <div>
                            <h3>Track Your Growth</h3>
                            <p>
                                Review your progress and celebrate every step
                                forward in your career journey.
                            </p>
                        </div>
                    </div>
                </section>

                {/* FOOTER */}
                <footer className="dashboard-footer">
                    <p>
                        © {new Date().getFullYear()} CareerTrack.
                        Built to support your career journey.
                    </p>
                    <span>Track. Prepare. Succeed.</span>
                </footer>

                {/* ADD / EDIT FORM */}
                <ApplicationForm
                    isOpen={isFormOpen}
                    onClose={closeApplicationForm}
                    onSuccess={() => fetchApplications(true)}
                    application={selectedApplication}
                />

            </main>
        </div>
    );
}

export default Dashboard;
