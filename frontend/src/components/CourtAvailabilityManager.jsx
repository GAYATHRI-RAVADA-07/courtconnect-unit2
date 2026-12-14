import { useState, useEffect } from "react";
import "./CourtAvailabilityManager.css";

function CourtAvailabilityManager({ court, canManage = false }) {

    const [availabilities, setAvailabilities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [availabilityDate, setAvailabilityDate] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [editingAvailability, setEditingAvailability] = useState(null);

    useEffect(() => {
        fetch(`http://localhost:8080/api/court-availabilities?courtId=${court.id}`)
            .then(async (response) => {
                if (!response.ok) {
                    throw new Error("Failed to load court availability");
                }

                return response.json();
            })
            .then((data) => {
                const now = new Date();
                const today = [
                    now.getFullYear(),
                    String(now.getMonth() + 1).padStart(2, "0"),
                    String(now.getDate()).padStart(2, "0"),
                ].join("-");

                const futureSlots = data
                    .filter((slot) => slot.availabilityDate >= today)
                    .sort((a, b) => {
                        const dateComparison = a.availabilityDate.localeCompare(
                            b.availabilityDate
                        );

                        return dateComparison !== 0
                            ? dateComparison
                            : a.startTime.localeCompare(b.startTime);
                    });

                setAvailabilities(futureSlots);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [court.id]);

    const formatTime = (time) => {
        const [hours, minutes] = time.split(":");
        const date = new Date();
        date.setHours(Number(hours), Number(minutes));

        return date.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
        });
    };

    const handleEditAvailability = (slot) => {
        setEditingAvailability(slot);
        setAvailabilityDate(slot.availabilityDate);
        setStartTime(slot.startTime.substring(0, 5));
        setEndTime(slot.endTime.substring(0, 5));
        setError("");
        setMessage("");
        setShowForm(true);
    };

    const handleDeleteAvailability = async (slot) => {
        setError("");
        setMessage("");

        try {
            const response = await fetch(
                `http://localhost:8080/api/court-availabilities/${slot.id}`,
                {
                    method: "DELETE",
                }
            );

            if (!response.ok) {
                const data = await response.json();
                throw new Error(
                    data.message || "Failed to delete availability"
                );
            }

            setAvailabilities((previous) =>
                previous.filter((item) => item.id !== slot.id)
            );

            setMessage("Availability deleted successfully.");
        } catch (err) {
            setError(err.message);
        }
    };

    const handleSaveAvailability = async (event) => {
        event.preventDefault();

        setError("");
        setMessage("");
        setSaving(true);

        const isEditing = editingAvailability !== null;

        try {
            const response = await fetch(
                isEditing
                    ? `http://localhost:8080/api/court-availabilities/${editingAvailability.id}`
                    : "http://localhost:8080/api/court-availabilities",
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        availabilityDate,
                        startTime: `${startTime}:00`,
                        endTime: `${endTime}:00`,
                        status: editingAvailability?.status || "AVAILABLE",
                        court: {
                            id: court.id,
                        },
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to save availability"
                );
            }

            setAvailabilities((previous) => {
                const updated = isEditing
                    ? previous.map((slot) =>
                        slot.id === data.id ? data : slot
                    )
                    : [...previous, data];

                return updated.sort((a, b) =>
                    a.availabilityDate.localeCompare(b.availabilityDate) ||
                    a.startTime.localeCompare(b.startTime)
                );
            });

            setShowForm(false);
            setEditingAvailability(null);
            setMessage(
                isEditing
                    ? "Availability updated successfully."
                    : "Availability added successfully."
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const formatDate = (date) => {
        return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    return (
        <div className="availability-section">
            <div className="availability-header">
                <h4>Court Availability</h4>

                {canManage && (
                    <button
                        type="button"
                        className="btn-primary"
                        onClick={() => {
                            setMessage("");
                            setError("");
                            setAvailabilityDate("");
                            setStartTime("");
                            setEndTime("");
                            setEditingAvailability(null);
                            setShowForm(true);
                        }}
                    >
                        Add Availability
                    </button>
                )}
            </div>


            {canManage && showForm && (
                <form
                    className="availability-form"
                    onSubmit={handleSaveAvailability}
                >
                    <h5>
                        {editingAvailability ? "Edit Availability" : "Add Availability"}
                    </h5>
                    <label>Availability Date</label>
                    <input
                        type="date"
                        value={availabilityDate}
                        onChange={(e) => setAvailabilityDate(e.target.value)}
                        min={new Date().getFullYear() + "-" +
                            String(new Date().getMonth() + 1).padStart(2, "0") + "-" +
                            String(new Date().getDate()).padStart(2, "0")}
                        required
                    />

                    <label>Start Time</label>
                    <input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        required
                    />

                    <label>End Time</label>
                    <input
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        required
                    />

                    {error && <p className="form-error">{error}</p>}

                    <button type="submit" className="btn-primary"  disabled={saving}>
                        {saving
                            ? "Saving..."
                            : editingAvailability
                                ? "Update Availability"
                                : "Save Availability"}
                    </button>

                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                            setEditingAvailability(null);
                            setShowForm(false);
                            setError("");
                        }}
                    >
                        Cancel
                    </button>
                </form>
            )}

            {loading && <p>Loading availability...</p>}

            {error && <p className="form-error">{error}</p>}

            {!loading && !error && availabilities.length === 0 && (
                <p>No upcoming availability slots.</p>
            )}

            {!loading && availabilities.length > 0 && (
                <div className="availability-list">
                    {availabilities.map((slot) => (
                        <div className="availability-item" key={slot.id}>
                            <div>
                                <strong>{formatDate(slot.availabilityDate)}</strong>
                                <p>
                                    {formatTime(slot.startTime)} –{" "}
                                    {formatTime(slot.endTime)}
                                </p>
                            </div>

                            <span className="availability-status">
                                {slot.status}
                            </span>

                            {canManage && (
                                <>
                                    <button
                                        type="button"
                                        className="btn-edit"
                                        onClick={() => handleEditAvailability(slot)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        className="btn-delete"
                                        onClick={() => handleDeleteAvailability(slot)}
                                    >
                                        Delete
                                    </button>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default CourtAvailabilityManager;