import { BriefcaseBusiness } from "lucide-react";

function StatCard({ title, count, icon: Icon = BriefcaseBusiness, color }) {
    return (
        <div className="stat-card">
            <div className="stat-info">
                <p>{title}</p>
                <h2>{count}</h2>
            </div>

            <div className={`stat-icon ${color}`}>
                <Icon size={24} />
            </div>
        </div>
    );
}

export default StatCard;