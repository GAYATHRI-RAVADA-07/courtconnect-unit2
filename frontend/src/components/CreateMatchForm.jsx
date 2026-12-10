
import { useState, useEffect } from "react";
import Button from "./Button";

function CreateMatchForm({ onCreateMatch }) {
    const [availabilities, setAvailabilities] = useState([]);
    const [players, setPlayers] = useState([]);
    const [loadingData, setLoadingData] = useState(true);

    const [sport, setSport] = useState("");
    const [skillLevel, setSkillLevel] = useState("");
    const [maxPlayers, setMaxPlayers] = useState("");
    const [availabilityId, setAvailabilityId] = useState("");
    const [playerId, setPlayerId] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");

    // Load available court slots and player profiles from backend
    useEffect(() => {
        async function fetchFormData() {
            try {
                const [availabilityResponse, playersResponse] = await Promise.all([
                    fetch("http://localhost:8080/api/court-availabilities"),
                    fetch("http://localhost:8080/api/player-profiles"),
                ]);

                if (!availabilityResponse.ok || !playersResponse.ok) {
                    throw new Error("Unable to load court availability or players.");
                }

                const availabilityData = await availabilityResponse.json();
                const playersData = await playersResponse.json();

                setAvailabilities(availabilityData);
                setPlayers(playersData);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoadingData(false);
            }
        }

        fetchFormData();
    }, []);

    // Create a match using the backend API
    async function handleSubmit(event) {
        event.preventDefault();

        if (!startTime || !endTime || startTime >= endTime) {
            setError("Match end time must be after start time.");
            return;
        }

        const selectedAvailability = availabilities.find(
            (slot) => slot.id === Number(availabilityId)
        );

        if (
            !selectedAvailability ||
            startTime < selectedAvailability.startTime.slice(0,5) ||
            endTime > selectedAvailability.endTime.slice(0,5)
        ) {
            setError("Match time must be within court availability.");
            return;
        }

        setError("");

        const newMatch = {
            sport,
            skillLevel,
            maxPlayers: Number(maxPlayers),
            description,
            startTime,
            endTime,
            status: "OPEN",
            createdByPlayer: {
                id: Number(playerId),
            },
            availability: {
                id: Number(availabilityId),
            },
        };

        try {
            const response = await fetch("http://localhost:8080/api/matches", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(newMatch),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Failed to create match.");
            }

            const savedMatch = await response.json();

            onCreateMatch({
                id: savedMatch.id,
                sport: savedMatch.sport,
                skillLevel: savedMatch.skillLevel,
                maxPlayers: savedMatch.maxPlayers,
                location: savedMatch.availability.court.location,
                date: savedMatch.availability.availabilityDate,
                time: `${savedMatch.startTime} - ${savedMatch.endTime}`,
                organizer: savedMatch.createdByPlayer.name,
                currentPlayers: 1,
                joined: true,
            });

            // Clear the form after successful creation
            setSport("");
            setSkillLevel("");
            setMaxPlayers("");
            setDescription("");
            setAvailabilityId("");
            setPlayerId("");
            setStartTime("");
            setEndTime("");
        } catch (error) {
            setError(error.message);
        }
    }

    return (
        <div>
            {error && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h2>Match Error</h2>
                        <p>{error}</p>
                        <Button onClick={() => setError("")}>Close</Button>
                    </div>
                </div>
            )}

            <form className="create-match-form" onSubmit={handleSubmit}>
                {loadingData ? (
                    <p>Loading court availability and players...</p>
                ) : (
                    <>
                        <h2>Create a Match</h2>

                        <label>Sport:</label>
                        <input
                            type="text"
                            value={sport}
                            onChange={(event) => setSport(event.target.value)}
                            placeholder="Enter sport"
                            required
                        />

                        <label>Court Availability:</label>
                        <select
                            value={availabilityId}
                            onChange={(event) => setAvailabilityId(event.target.value)}
                            required
                        >
                            <option value="">Select an available court slot</option>

                            {availabilities
                                .filter((slot) => slot.status === "AVAILABLE")
                                .map((slot) => (
                                    <option key={slot.id} value={slot.id}>
                                        {slot.court.courtName} - {slot.court.location} -{" "}
                                        {slot.availabilityDate} ({slot.startTime} to {slot.endTime})
                                    </option>
                                ))}
                        </select>

                        <label>Match Start Time:</label>
                        <input
                            type="time"
                            value={startTime}
                            onChange={(event) => setStartTime(event.target.value)}
                            required
                        />

                        <label>Match End Time:</label>
                        <input
                            type="time"
                            value={endTime}
                            onChange={(event) => setEndTime(event.target.value)}
                            required
                        />

                        <label>Skill Level:</label>
                        <select
                            value={skillLevel}
                            onChange={(event) => setSkillLevel(event.target.value)}
                            required
                        >
                            <option value="">Select skill level</option>
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                        </select>

                        <label>Description:</label>
                        <textarea
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            placeholder="Describe your match"
                            required
                        />

                        <label>Maximum Players:</label>
                        <input
                            type="number"
                            min="1"
                            value={maxPlayers}
                            onChange={(event) => setMaxPlayers(event.target.value)}
                            placeholder="Maximum number of players"
                            required
                        />

                        <label>Created By:</label>
                        <select
                            value={playerId}
                            onChange={(event) => setPlayerId(event.target.value)}
                            required
                        >
                            <option value="">Select player</option>

                            {players.map((player) => (
                                <option key={player.id} value={player.id}>
                                    {player.name}
                                </option>
                            ))}
                        </select>

                        <Button type="submit">Create Match</Button>
                    </>
                )}
            </form>
        </div>
    );
}

export default CreateMatchForm;
