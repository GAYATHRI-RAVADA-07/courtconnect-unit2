import "./EditMatchForm.css";
import { useState } from "react";
import Button from "./Button";

function EditMatchForm({ match, onSave, onCancel }) {
    const [skillLevel, setSkillLevel] = useState(match.skillLevel);
    const [maxPlayers, setMaxPlayers] = useState(String(match.maxPlayers));
    const [description, setDescription] = useState(match.description || "");
    const [startTime, setStartTime] = useState(match.startTime.slice(0, 5));
    const [endTime, setEndTime] = useState(match.endTime.slice(0, 5));
    const [error, setError] = useState("");

    function handleSubmit(event) {
        event.preventDefault();

        if (startTime >= endTime) {
            setError("End time must be after start time.");
            return;
        }

        if (Number(maxPlayers) < match.currentPlayers) {
            setError(
                `Maximum players cannot be less than the ${match.currentPlayers} players already joined.`
            );
            return;
        }

        if (Number(maxPlayers) < 1) {
            setError("Maximum players must be at least 1.");
            return;
        }

        setError("");

        onSave({
            skillLevel,
            maxPlayers,
            description,
            startTime,
            endTime,
        });
    }

    return (
        <form className="edit-match-form" onSubmit={handleSubmit}>
            <h2>Edit Match</h2>

            <p>Sport: {match.sport}</p>
            <p>Location: {match.location}</p>
            <p>Date: {match.date}</p>

            {error && <p className="error-message">{error}</p>}

            <label>Start Time:</label>
            <input
                type="time"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                required
            />

            <label>End Time:</label>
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
                min={match.currentPlayers}
                value={maxPlayers}
                onChange={(event) => setMaxPlayers(event.target.value)}
                required
            />

            <Button type="submit">Save Changes</Button>
            <Button type="button" onClick={onCancel}>
                Cancel
            </Button>
        </form>
    );
}

export default EditMatchForm;
