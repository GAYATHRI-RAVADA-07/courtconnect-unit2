import "./CreateMatchForm.css";
import { useState, useEffect } from "react";
import Button from "./Button";

function formatAvailabilityDate(date) {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function formatAvailabilityTime(time) {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
    });
}

function timeToMinutes(time) {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
}

function CreateMatchForm({ onCreateMatch, selectedAccount }) {
    const [availabilities, setAvailabilities] = useState([]);
    const [loadingData, setLoadingData] = useState(true);
    const [matches, setMatches] = useState([]);

    const [sport, setSport] = useState("");
    const [skillLevel, setSkillLevel] = useState("");
    const [maxPlayers, setMaxPlayers] = useState("");
    const [availabilityId, setAvailabilityId] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");

    const [selectedCourtId, setSelectedCourtId] = useState("");
    const [selectedDate, setSelectedDate] = useState("");

    // Load court availability and existing matches
    useEffect(() => {
        async function fetchFormData() {
            try {
                const response = await fetch(
                    "http://localhost:8080/api/court-availabilities"
                );

                if (!response.ok) {
                    throw new Error("Unable to load court availability.");
                }

                const availabilityData = await response.json();
                setAvailabilities(availabilityData);

                const matchesResponse = await fetch(
                    "http://localhost:8080/api/matches"
                );

                if (!matchesResponse.ok) {
                    throw new Error("Failed to load matches.");
                }

                const matchesData = await matchesResponse.json();
                setMatches(matchesData);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoadingData(false);
            }
        }

        fetchFormData();
    }, []);

    // Get future availability windows
    const futureAvailabilities = availabilities.filter(
        (slot) =>
            slot.status === "AVAILABLE" &&
            slot.availabilityDate >=
            new Date().toLocaleDateString("en-CA")
    );

    // Get unique courts
    const availableCourts = [
        ...new Map(
            futureAvailabilities.map((slot) => [
                slot.court.id,
                slot.court,
            ])
        ).values(),
    ];

    // Get unique dates for the selected court
    const availableDates = [
        ...new Set(
            futureAvailabilities
                .filter(
                    (slot) =>
                        String(slot.court.id) === selectedCourtId
                )
                .map((slot) => slot.availabilityDate)
        ),
    ].sort();

    // Find availability for the selected court and date
    const selectedAvailability = futureAvailabilities.find(
        (slot) =>
            String(slot.court.id) === selectedCourtId &&
            slot.availabilityDate === selectedDate
    );

    // Automatically set the availability ID
    useEffect(() => {
        if (selectedAvailability) {
            setAvailabilityId(String(selectedAvailability.id));
        } else {
            setAvailabilityId("");
        }
    }, [selectedAvailability]);

    // Find active matches within the selected availability window
    const bookedMatches = selectedAvailability
        ? matches.filter(
            (match) =>
                match.availability?.id === selectedAvailability.id &&
                ["OPEN", "FULL"].includes(match.status) &&
                match.startTime < match.endTime
        )
        : [];

    const availabilityStart = selectedAvailability
        ? selectedAvailability.startTime.slice(0, 5)
        : "";

    const availabilityEnd = selectedAvailability
        ? selectedAvailability.endTime.slice(0, 5)
        : "";

    const totalAvailabilityMinutes = selectedAvailability
        ? timeToMinutes(availabilityEnd) -
        timeToMinutes(availabilityStart)
        : 0;

    // Calculate booked sections for the timeline
    const bookedSections = bookedMatches
        .map((match) => {
            const start = timeToMinutes(match.startTime.slice(0, 5));
            const end = timeToMinutes(match.endTime.slice(0, 5));
            const windowStart = timeToMinutes(availabilityStart);
            const windowEnd = timeToMinutes(availabilityEnd);

            const clippedStart = Math.max(start, windowStart);
            const clippedEnd = Math.min(end, windowEnd);

            return {
                id: match.id,
                start: clippedStart,
                end: clippedEnd,
                left:
                    ((clippedStart - windowStart) /
                        totalAvailabilityMinutes) *
                    100,
                width:
                    ((clippedEnd - clippedStart) /
                        totalAvailabilityMinutes) *
                    100,
            };
        })
        .filter((section) => section.end > section.start);

    // Create a match using the backend API
    async function handleSubmit(event) {
        event.preventDefault();

        if (!startTime || !endTime || startTime >= endTime) {
            setError("Match end time must be after start time.");
            return;
        }

        const selectedSlot = availabilities.find(
            (slot) => slot.id === Number(availabilityId)
        );

        if (
            !selectedSlot ||
            startTime < selectedSlot.startTime.slice(0, 5) ||
            endTime > selectedSlot.endTime.slice(0, 5)
        ) {
            setError("Match time must be within court availability.");
            return;
        }

        // Prevent overlapping with existing matches
        const hasConflict = bookedMatches.some(
            (match) =>
                startTime < match.endTime.slice(0, 5) &&
                endTime > match.startTime.slice(0, 5)
        );

        if (hasConflict) {
            setError("This time overlaps with an existing match. Please choose another time.");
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
                id: selectedAccount.id,
            },
            availability: {
                id: Number(availabilityId),
            },
        };

        try {
            const response = await fetch(
                "http://localhost:8080/api/matches",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(newMatch),
                }
            );

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(
                    errorData.message || "Failed to create match."
                );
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

            // Update local matches so the timeline reflects the new booking
            setMatches((previousMatches) => [
                ...previousMatches,
                savedMatch,
            ]);

            // Reset form fields
            setSport("");
            setSkillLevel("");
            setMaxPlayers("");
            setDescription("");
            setAvailabilityId("");
            setStartTime("");
            setEndTime("");
            setSelectedCourtId("");
            setSelectedDate("");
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
                        <Button onClick={() => setError("")}>
                            Close
                        </Button>
                    </div>
                </div>
            )}

            <form
                className="create-match-form"
                onSubmit={handleSubmit}
            >
                {loadingData ? (
                    <p>Loading court availability...</p>
                ) : (
                    <>
                        <h2>Create a Match</h2>

                        <label>Sport:</label>
                        <input
                            type="text"
                            value={sport}
                            onChange={(event) =>
                                setSport(event.target.value)
                            }
                            placeholder="Enter sport"
                            required
                        />

                        <label>Court:</label>
                        <select
                            value={selectedCourtId}
                            onChange={(event) => {
                                setSelectedCourtId(event.target.value);
                                setSelectedDate("");
                                setAvailabilityId("");
                                setStartTime("");
                                setEndTime("");
                            }}
                            required
                        >
                            <option value="">Select a court</option>

                            {availableCourts.map((court) => (
                                <option
                                    key={court.id}
                                    value={court.id}
                                >
                                    {court.courtName} - {court.location}
                                </option>
                            ))}
                        </select>

                        <label>Date:</label>
                        <select
                            value={selectedDate}
                            onChange={(event) => {
                                setSelectedDate(event.target.value);
                                setAvailabilityId("");
                                setStartTime("");
                                setEndTime("");
                            }}
                            disabled={!selectedCourtId}
                            required
                        >
                            <option value="">Select a date</option>

                            {availableDates.map((date) => (
                                <option key={date} value={date}>
                                    {formatAvailabilityDate(date)}
                                </option>
                            ))}
                        </select>

                        {selectedAvailability && (
                            <div className="availability-section">
                                <h3>Court Availability</h3>

                                <p>
                                    {formatAvailabilityTime(availabilityStart)}
                                    {" – "}
                                    {formatAvailabilityTime(availabilityEnd)}
                                </p>

                                <div className="availability-bar">
                                    <div className="available-background" />
                                    {bookedSections.map((section) => (
                                        <div
                                            key={section.id}
                                            className="booked-section"
                                            style={{ left: `${section.left}%`, width: `${section.width}%` }}
                                            title="Booked"
                                        />
                                    ))}
                                </div>

                                <div className="availability-time-labels">
                                    <span>{formatAvailabilityTime(availabilityStart)}</span>

                                    {bookedSections.map((section) => (
                                        <span
                                            key={section.id}
                                            style={{
                                                left: `${((section.start - timeToMinutes(availabilityStart)) / totalAvailabilityMinutes) * 100}%`,
                                            }}
                                        >
                                            {formatAvailabilityTime(
                                                `${String(Math.floor(section.start / 60)).padStart(2, "0")}:${String(section.start % 60).padStart(2, "0")}`
                                            )}
                                        </span>
                                    ))}

                                    {bookedSections.map((section) => (
                                        <span
                                            key={`${section.id}-end`}
                                            style={{
                                                left: `${((section.end - timeToMinutes(availabilityStart)) / totalAvailabilityMinutes) * 100}%`,
                                            }}
                                        >
                                            {formatAvailabilityTime(
                                                `${String(Math.floor(section.end / 60)).padStart(2, "0")}:${String(section.end % 60).padStart(2, "0")}`
                                            )}
                                        </span>
                                    ))}

                                    <span className="availability-end-label">
                                        {formatAvailabilityTime(availabilityEnd)}
                                    </span>
                                </div>


                                    <div className="availability-legend">
                                    <span>
                                        <span className="legend-color available-color" />
                                        Available
                                    </span>

                                    <span>
                                        <span className="legend-color booked-color" />
                                        Booked
                                    </span>
                                </div>
                            </div>
                        )}

                        <label>Match Start Time:</label>
                        <input
                            type="time"
                            value={startTime}
                            onChange={(event) =>
                                setStartTime(event.target.value)
                            }
                            required
                            disabled={!selectedAvailability}
                            min={availabilityStart || undefined}
                            max={availabilityEnd || undefined}
                        />

                        <label>Match End Time:</label>
                        <input
                            type="time"
                            value={endTime}
                            onChange={(event) =>
                                setEndTime(event.target.value)
                            }
                            required
                            disabled={!selectedAvailability}
                            min={startTime || availabilityStart || undefined}
                            max={availabilityEnd || undefined}
                        />

                        <label>Skill Level:</label>
                        <select
                            value={skillLevel}
                            onChange={(event) =>
                                setSkillLevel(event.target.value)
                            }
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
                            onChange={(event) =>
                                setDescription(event.target.value)
                            }
                            placeholder="Describe your match"
                            required
                        />

                        <label>Maximum Players:</label>
                        <input
                            type="number"
                            min="1"
                            value={maxPlayers}
                            onChange={(event) =>
                                setMaxPlayers(event.target.value)
                            }
                            placeholder="Maximum number of players"
                            required
                        />

                        <Button type="submit">Create Match</Button>
                    </>
                )}
            </form>
        </div>
    );
}

export default CreateMatchForm;
