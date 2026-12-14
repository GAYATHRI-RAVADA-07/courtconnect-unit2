import { useState, useEffect } from "react";
import MatchList from "../components/MatchList";
import CreateMatchForm from "../components/CreateMatchForm";
import EditMatchForm from "../components/EditMatchForm";
import { matches as initialMatches } from "../mockdata/matches";
import Button from "../components/Button";
import "./Matches.css";

function Matches({ selectedAccount }) {
  // Store matches, search/filter values, and form visibility
  const [matches, setMatches] = useState([]);
  const [matchToEdit, setMatchToEdit] = useState(null);
  const [updateMessage, setUpdateMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [matchToCancel, setMatchToCancel] = useState(null);

    useEffect(() => {
        Promise.all([
            fetch("http://localhost:8080/api/matches"),
            fetch("http://localhost:8080/api/match-participations"),
        ])
            .then(async ([matchesResponse, participationsResponse]) => {
                if (!matchesResponse.ok || !participationsResponse.ok) {
                    throw new Error("Failed to fetch match data");
                }

                const matchesData = await matchesResponse.json();
                const participationsData = await participationsResponse.json();

                setMatches(
                    matchesData.map((match) => {
                        const matchParticipations = participationsData.filter(
                            (participation) => participation.match?.id === match.id,
                        );

                        const joinedParticipations = matchParticipations.filter(
                            (participation) => participation.status === "JOINED",
                        );

                        return {
                            id: match.id,
                            status: match.status,
                            sport: match.sport,
                            skillLevel: match.skillLevel,
                            maxPlayers: match.maxPlayers,
                            description: match.description,
                            startTime: match.startTime,
                            endTime: match.endTime,
                            availabilityId: match.availability?.id,
                            creatorId: match.createdByPlayer?.id,
                            location:
                                match.availability?.court?.location ?? "Location unavailable",
                            date: match.availability?.availabilityDate,
                            time: `${match.startTime} - ${match.endTime}`,
                            organizer: match.createdByPlayer?.name ?? "Unknown Player",
                            currentPlayers: joinedParticipations.length,
                            joined:
                                selectedAccount.accountType === "PLAYER" &&
                                joinedParticipations.some(
                                    (participation) =>
                                        participation.player?.id === selectedAccount.id,
                                ),
                        };
                    }),
                );

                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            });
    }, [selectedAccount]);

  const [searchTerm, setSearchTerm] = useState("");
  const [skillFilter, setSkillFilter] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Add the newly created match to the existing matches
  function handleCreateMatchForm(newMatch) {
    setMatches((currentMatches) => [...currentMatches, newMatch]);
  }
  const today = new Date().toLocaleDateString("en-CA");

  // Show only future matches that match the search and selected skill level
  const filteredMatches = matches.filter((game) => {
  const matchesSearch = game.sport
    .toLowerCase()
    .includes(searchTerm.toLowerCase());

  const matchesSkill =
    skillFilter === "" || game.skillLevel === skillFilter;

  const matchesDate = game.date >= today;

  const matchesStatus = game.status !== "CANCELLED";

  return matchesSearch && matchesSkill && matchesDate && matchesStatus;
});

   // Increase the player count when a user joins an available match
    async function handleJoinMatch(matchId) {
        if (selectedAccount.accountType !== "PLAYER") {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:8080/api/match-participations/join?playerId=${selectedAccount.id}&matchId=${matchId}`,
                {
                    method: "POST",
                }
            );

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Failed to join match");
            }

            setMatches((currentMatches) =>
                currentMatches.map((match) =>
                    match.id === matchId
                        ? {
                            ...match,
                            currentPlayers: match.currentPlayers + 1,
                            joined: true,
                        }
                        : match
                )
            );
        } catch (error) {
            alert(error.message);
        }
    }

    async function handleLeaveMatch(matchId) {
        if (selectedAccount.accountType !== "PLAYER") {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:8080/api/match-participations/leave?playerId=${selectedAccount.id}&matchId=${matchId}`,
                {
                    method: "DELETE",
                }
            );

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Failed to leave match");
            }

            setMatches((currentMatches) =>
                currentMatches.map((match) =>
                    match.id === matchId
                        ? {
                            ...match,
                            currentPlayers: Math.max(0, match.currentPlayers - 1),
                            joined: false,
                        }
                        : match
                )
            );
        } catch (error) {
            alert(error.message);
        }
    }

    function handleCancelMatch(matchId) {
        setMatchToCancel(matchId);
    }

    const handleEditMatch = (match) => {
        setMatchToEdit(match);
    };

    const handleUpdateMatch = async (updatedFields) => {
        try {
            const response = await fetch(
                `http://localhost:8080/api/matches/${matchToEdit.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        sport: matchToEdit.sport,
                        status: matchToEdit.status,
                        skillLevel: updatedFields.skillLevel,
                        maxPlayers: Number(updatedFields.maxPlayers),
                        description: updatedFields.description,
                        startTime: updatedFields.startTime,
                        endTime: updatedFields.endTime,
                    }),
                }
            );

            if (!response.ok) {
                const errorData = await response.json();

                throw new Error(
                    errorData.message ||
                    errorData.status ||
                    errorData.error ||
                    JSON.stringify(errorData)
                );
            }

            setMatches((previousMatches) =>
                previousMatches.map((match) =>
                    match.id === matchToEdit.id
                        ? {
                            ...match,
                            ...updatedFields,
                            maxPlayers: Number(updatedFields.maxPlayers),
                            time: `${updatedFields.startTime} - ${updatedFields.endTime}`,
                        }
                        : match
                )
            );

            setMatchToEdit(null);
            setUpdateMessage("Match updated successfully!");
        } catch (error) {
            setUpdateMessage(error.message);
        }
    };

    async function confirmCancelMatch() {
        try {
            const response = await fetch(
                `http://localhost:8080/api/matches/${matchToCancel}`,
                {
                    method: "DELETE",
                }
            );

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(
                    errorData.message ||
                    errorData.error ||
                    errorData.status ||
                    "Failed to cancel match"
                );
            }

            setMatches((currentMatches) =>
                currentMatches.filter((match) => match.id !== matchToCancel)
            );

            setMatchToCancel(null);
        } catch (error) {
            alert(error.message);
        }
    }

  return (
    <main className="matches-page">
      <div className="matches-header">
        <h1>Matches</h1>
        <p>Find a game that matches your sport and skill level.</p>
      </div>

      <div className="match-controls">
        <input
          type="text"
          placeholder="Search by sport..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <div className="skill-filter">
          <label htmlFor="skill-level">Skill Level</label>

          <select
            id="skill-level"
            value={skillFilter}
            onChange={(event) => setSkillFilter(event.target.value)}
          >
            <option value="">All Skill Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

          {selectedAccount.accountType === "PLAYER" && (
              <Button
                  onClick={() => setShowCreateForm(!showCreateForm)}
              >
                  {showCreateForm ? "Cancel" : "Create Match"}
              </Button>
          )}
      </div>

        {showCreateForm && selectedAccount.accountType === "PLAYER" && (
            <CreateMatchForm
                selectedAccount={selectedAccount}
                onCreateMatch={handleCreateMatchForm}
            />
        )}

      <section className="matches-list-section">
        <h2>Available Matches</h2>

        {loading ? (
            <p>Loading matches...</p>
        ) : error ? (
            <p className="no-matches">{error}</p>
        ) : filteredMatches.length === 0 ? (
            <p className="no-matches">
              No matches found. Try a different search or skill level.
            </p>
        ) : (
            <MatchList
                games={filteredMatches}
                selectedAccount={selectedAccount}
                onJoinMatch={handleJoinMatch}
                onCancelMatch={handleCancelMatch}
                onLeaveMatch={handleLeaveMatch}
                onEditMatch={handleEditMatch}
            />
        )}

          {matchToEdit && (
              <EditMatchForm
                  match={matchToEdit}
                  onSave={handleUpdateMatch}
                  onCancel={() => setMatchToEdit(null)}
              />
          )}

      </section>
        {updateMessage && (
            <div className="modal-overlay">
                <div className="modal">
                    <h2>
                        {updateMessage === "Match updated successfully!"
                            ? "Success"
                            : "Update Error"}
                    </h2>

                    <p>{updateMessage}</p>

                    <Button onClick={() => setUpdateMessage("")}>
                        Close
                    </Button>
                </div>
            </div>
        )}


        {matchToCancel !== null && (
            <div className="cancel-confirmation">
                <p>Are you sure you want to cancel this match?</p>

                <div className="cancel-confirmation-actions">
                    <Button onClick={confirmCancelMatch}>
                        Yes, Cancel Match
                    </Button>

                    <Button onClick={() => setMatchToCancel(null)}>
                        No, Go Back
                    </Button>
                </div>
            </div>
        )}

    </main>
  );
}

export default Matches;


