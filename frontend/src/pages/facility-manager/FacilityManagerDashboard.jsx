import { useState, useEffect } from "react";
import CourtList from "../../components/CourtList";
import "./FacilityManagerDashboard.css";
import EditCourtForm from "../../components/EditCourtForm";

function FacilityManagerDashboard({ selectedAccount }) {
    const [courts, setCourts] = useState([]);
    const [managerProfileId, setManagerProfileId] = useState(null);
    const [showCourtForm, setShowCourtForm] = useState(false);
    const [courtName, setCourtName] = useState("");
    const [sport, setSport] = useState("");
    const [location, setLocation] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [formError, setFormError] = useState("");
    const [editingCourt, setEditingCourt] = useState(null);

    useEffect(() => {
        if (selectedAccount.accountType !== "FACILITY_MANAGER") {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        fetch(
            `http://localhost:8080/api/facility-manager-profiles/user/${selectedAccount.id}`
        )
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to load manager profile");
                }
                return response.json();
            })
            .then((profile) => {
                setManagerProfileId(profile.id);

                return fetch(
                    `http://localhost:8080/api/courts/manager/${profile.id}`
                );
            })
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to load your courts");
                }
                return response.json();
            })
            .then((data) => {
                setCourts(data);
                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            });
    }, [selectedAccount]);

    const handleEditCourt = (court) => {
        setEditingCourt(court);
        setCourtName(court.courtName);
        setSport(court.sport);
        setLocation(court.location);
        setFormError("");
        setShowCourtForm(true);
    };

    const handleCancelEdit = () => {
        setEditingCourt(null);
        setShowCourtForm(false);
        setCourtName("");
        setSport("");
        setLocation("");
        setFormError("");
    };

    const handleAddCourt = async (event) => {
        event.preventDefault();
        setFormError("");

        try {
            const response = await fetch(
                editingCourt
                    ? `http://localhost:8080/api/courts/${editingCourt.id}`
                    : "http://localhost:8080/api/courts",
                {
                    method: editingCourt ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        courtName,
                        sport,
                        location,
                        status: editingCourt ? editingCourt.status : "ACTIVE",
                        facilityManager: {
                            id: managerProfileId,
                        },
                    }),
                }
            );

            if (!response.ok) {
                throw new Error("Failed to save court");
            }

            const savedCourt = await response.json();

            if (editingCourt) {
                setCourts((previousCourts) =>
                    previousCourts.map((court) =>
                        court.id === savedCourt.id ? savedCourt : court
                    )
                );
            } else {
                setCourts((previousCourts) => [...previousCourts, savedCourt]);
            }

            setCourtName("");
            setSport("");
            setLocation("");
            setEditingCourt(null);
            setShowCourtForm(false);

        } catch (error) {
            setFormError(error.message);
        }
    };


    if (selectedAccount.accountType !== "FACILITY_MANAGER") {
        return <main><h1>Manager access only</h1></main>;
    }

    if (loading) {
        return <main><p>Loading your courts...</p></main>;
    }

    if (error) {
        return <main><p>Error: {error}</p></main>;
    }

    return (
        <main className="manager-dashboard">


            <section className="manager-courts-section">
                <div className="manager-section-header">
                    <h2>My Courts</h2>

                    <button
                        type="button"
                        className="btn-primary"
                        onClick={() => {
                            setShowCourtForm(!showCourtForm);
                            setEditingCourt(null);
                            setCourtName("");
                            setSport("");
                            setLocation("");
                            setFormError("");
                        }}
                    >
                        {showCourtForm ? "Close Form" : "Add Court"}
                    </button>
                </div>
                {showCourtForm && !editingCourt && (
                    <form className="add-court-form" onSubmit={handleAddCourt}>
                        {formError && <p className="form-error">{formError}</p>}

                        <h3>{editingCourt ? "Edit Court" : "Add New Court"}</h3>

                        <label>Court Name</label>
                        <input
                            type="text"
                            value={courtName}
                            onChange={(e) => setCourtName(e.target.value)}
                            placeholder="Enter court name"
                            required
                        />

                        <label>Sport</label>
                        <select
                            value={sport}
                            onChange={(e) => setSport(e.target.value)}
                            required
                        >
                            <option value="">Select sport</option>
                            <option value="Tennis">Tennis</option>
                            <option value="Basketball">Basketball</option>
                            <option value="Badminton">Badminton</option>
                            <option value="Pickleball">Pickleball</option>
                            <option value="Volleyball">Volleyball</option>
                        </select>

                        <label>Location</label>
                        <input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="Enter court location"
                            required
                        />

                        <button type="submit" className="btn-primary">
                            {editingCourt ? "Update Court" : "Save Court"}
                        </button>

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => {
                                setShowCourtForm(false);
                                setCourtName("");
                                setSport("");
                                setLocation("");
                                setFormError("");
                            }}
                        >
                            Cancel
                        </button>
                    </form>
                )}
                {courts.length === 0 ? (
                    <p>You haven't added any courts yet.</p>
                ) : (
                    <CourtList
                        courts={courts}
                        onEditCourt={handleEditCourt}
                        editingCourtId={editingCourt?.id}
                        editForm={
                            showCourtForm && editingCourt ? (
                                <EditCourtForm
                                    courtName={courtName}
                                    setCourtName={setCourtName}
                                    sport={sport}
                                    setSport={setSport}
                                    location={location}
                                    setLocation={setLocation}
                                    formError={formError}
                                    onSubmit={handleAddCourt}
                                    onCancel={handleCancelEdit}
                                />
                            ) : null
                        }
                    />
                )}
            </section>
        </main>
    );
}

export default FacilityManagerDashboard;
