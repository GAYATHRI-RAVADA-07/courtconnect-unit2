import { useState, useEffect } from "react";
import "./CourtCard.css";
import CourtAvailabilityManager from "./CourtAvailabilityManager";

function CourtCard({
                       court,
                       onEditCourt,
                       isEditing,
                       editForm
                   }) {
    const isActive = court.status === "ACTIVE";

    const [operatingHours, setOperatingHours] = useState(null);
    const [loadingHours, setLoadingHours] = useState(true);
    const [showHoursForm, setShowHoursForm] = useState(false);
    const [openTime, setOpenTime] = useState("");
    const [closeTime, setCloseTime] = useState("");
    const [hoursError, setHoursError] = useState("");
    const [hoursMessage, setHoursMessage] = useState("");
    const [savingHours, setSavingHours] = useState(false);

    useEffect(() => {
        fetch(
            `http://localhost:8080/api/court-operating-hours/court/${court.id}`
        )
            .then(async (response) => {
                if (response.status === 404) {
                    return null;
                }

                if (!response.ok) {
                    throw new Error("Failed to load operating hours");
                }

                return response.json();
            })
            .then((data) => {
                setOperatingHours(data);
                if (data) {
                    setOpenTime(data.openTime.substring(0, 5));
                    setCloseTime(data.closeTime.substring(0, 5));
                }
            })
            .catch((error) => {
                setHoursError(error.message);
            })
            .finally(() => {
                setLoadingHours(false);
            });
    }, [court.id]);

    const formatTime = (time) => {
        if (!time) return "";

        const [hours, minutes] = time.split(":");
        const date = new Date();
        date.setHours(Number(hours), Number(minutes));

        return date.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
        });
    };

    const handleSaveHours = async (event) => {
        event.preventDefault();
        setHoursError("");
        setHoursMessage("");
        setSavingHours(true);

        try {
            const response = await fetch(
                operatingHours
                    ? `http://localhost:8080/api/court-operating-hours/${operatingHours.id}`
                    : "http://localhost:8080/api/court-operating-hours",
                {
                    method: operatingHours ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        openTime: `${openTime}:00`,
                        closeTime: `${closeTime}:00`,
                        court: {
                            id: court.id,
                        },
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to save operating hours"
                );
            }

            setOperatingHours(data);
            setOpenTime(data.openTime.substring(0, 5));
            setCloseTime(data.closeTime.substring(0, 5));
            setShowHoursForm(false);
            setHoursMessage("Operating hours saved successfully.");
        } catch (error) {
            setHoursError(error.message);
        } finally {
            setSavingHours(false);
        }
    };

    const handleOpenHoursForm = () => {
        setHoursError("");
        setHoursMessage("");

        if (operatingHours) {
            setOpenTime(operatingHours.openTime.substring(0, 5));
            setCloseTime(operatingHours.closeTime.substring(0, 5));
        } else {
            setOpenTime("");
            setCloseTime("");
        }

        setShowHoursForm(true);
    };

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

            <div className="operating-hours-section">
                <div className="operating-hours-header">
                    <h4>Operating Hours</h4>

                    {onEditCourt && !loadingHours && (
                        <button
                            type="button"
                            className="btn-primary"
                            onClick={handleOpenHoursForm}
                        >
                            {operatingHours ? "Edit Operating Hours" : "Set Operating Hours"}
                        </button>
                    )}
                </div>

                {loadingHours ? (
                    <p>Loading operating hours...</p>
                ) : operatingHours ? (
                    <p>
                        {formatTime(operatingHours.openTime)} –{" "}
                        {formatTime(operatingHours.closeTime)}
                    </p>
                ) : (
                    <p>Operating hours not set</p>
                )}

                {hoursError && !showHoursForm && (
                    <p className="form-error">{hoursError}</p>
                )}

                {hoursMessage && (
                    <p className="form-success">{hoursMessage}</p>
                )}

                {onEditCourt && showHoursForm && (
                    <form
                        className="operating-hours-form"
                        onSubmit={handleSaveHours}
                    >
                        <label>Opening Time</label>
                        <input
                            type="time"
                            value={openTime}
                            onChange={(e) => setOpenTime(e.target.value)}
                            required
                        />

                        <label>Closing Time</label>
                        <input
                            type="time"
                            value={closeTime}
                            onChange={(e) => setCloseTime(e.target.value)}
                            required
                        />

                        {hoursError && (
                            <p className="form-error">{hoursError}</p>
                        )}

                        <button type="submit" className="btn-primary" disabled={savingHours}>
                            {savingHours ? "Saving..." : "Save Hours"}
                        </button>

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => {
                                setShowHoursForm(false);
                                setHoursError("");
                            }}
                        >
                            Cancel
                        </button>
                    </form>
                )}
            </div>

            <CourtAvailabilityManager
                court={court}
                canManage={Boolean(onEditCourt)}
            />

            {onEditCourt && (
                <button
                    type="button"
                    className="btn-edit-court"
                    onClick={() => onEditCourt(court)}
                >
                    Edit Court
                </button>
            )}
            {isEditing && editForm}
        </div>
    );
}

export default CourtCard;
