import { useState, useEffect } from "react";
import MatchList from "../components/MatchList";
import CreateMatchForm from "../components/CreateMatchForm";
import { matches as initialMatches } from "../mockdata/matches";
import Button from "../components/Button";

function Matches() {
  // Store matches, search/filter values, and form visibility
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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
                            sport: match.sport,
                            skillLevel: match.skillLevel,
                            maxPlayers: match.maxPlayers,
                            location:
                                match.availability?.court?.location ?? "Location unavailable",
                            date: match.availability?.availabilityDate,
                            time: `${match.startTime} - ${match.endTime}`,
                            organizer: match.createdByPlayer?.name ?? "Unknown Player",
                            currentPlayers: joinedParticipations.length,
                            joined: joinedParticipations.some(
                                (participation) => participation.player?.id === 1,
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
    }, []);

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

  return matchesSearch && matchesSkill && matchesDate;
});

   // Increase the player count when a user joins an available match
  function handleJoinMatch(matchId) {
    setMatches((currentMatches) =>
      currentMatches.map((match) => {
        if (match.id === matchId && match.currentPlayers < match.maxPlayers) {
          return {
            ...match,
            currentPlayers: match.currentPlayers + 1,
            joined: true,
          };
        }

        return match;
      }),
    );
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

        <Button
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          {showCreateForm ? "Cancel" : "Create Match"}
        </Button>
      </div>

      {showCreateForm && (
        <CreateMatchForm onCreateMatch={handleCreateMatchForm} />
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
            <MatchList games={filteredMatches} onJoinMatch={handleJoinMatch} />
        )}

      </section>
    </main>
  );
}

export default Matches;


