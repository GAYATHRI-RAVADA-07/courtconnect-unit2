import "./CourtCard.css";

function CourtCard({ court, onEditCourt }) {
    const isActive = court.status === "ACTIVE";

    return (
        <div className="court-card">
            <div className="card-header">
                <h3>{court.sport} Court</h3>
                <span className={`status-badge ${isActive ? "available" : "booked"}`}>
          <span className="status-dot"></span>
                    {isActive ? "Active" : "Inactive"}
        </span>
            </div>

            <div className="card-details">
                <div className="detail-row">
                    <span className="detail-label">Sport</span>
                    <span className="detail-value">{court.sport}</span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">Location</span>
                    <span className="detail-value">{court.location}</span>
                </div>
            </div>

            {onEditCourt && (
                <button
                    type="button"
                    onClick={() => onEditCourt(court)}
                >
                    Edit Court
                </button>
            )}

        </div>
    );
}

export default CourtCard;
