
import "./MatchCard.css";
import Button from "./Button";

function formatTime(time) {
    if (!time) return "Time unavailable";

    const match = time.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);

    if (!match) return time;

    const hours = Number(match[1]);
    const minutes = match[2];
    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;

    return `${displayHours}:${minutes} ${period}`;
}

function formatTimeRange(timeRange) {
    if (!timeRange) return "Time unavailable";

    const [start, end] = timeRange.split(/\s*-\s*/);

    if (!end) return formatTime(start);

    return `${formatTime(start)} – ${formatTime(end)}`;
}

function MatchCard({
                       match,
                       selectedAccount,
                       onJoinMatch,
                       onLeaveMatch,
                       onCancelMatch,
                       onEditMatch,
                   }) {
    const isPlayer = selectedAccount.accountType === "PLAYER";
    const isCreator = isPlayer && match.creatorId === selectedAccount.id;

    let buttonText = "Join Match";

    if (match.joined) {
        buttonText = "Joined!";
    } else if (match.currentPlayers >= match.maxPlayers) {
        buttonText = "Match Full";
    }

    return (
        <div className="match-card">
            <div className="match-card-header">
                <h3>{match.sport}</h3>
                <span className="match-skill">{match.skillLevel}</span>
            </div>

            <div className="match-schedule">
                <div>
                    <span className="match-label">DATE</span>
                    <strong>{match.date}</strong>
                </div>

                <div>
                    <span className="match-label">TIME</span>
                    <strong>{formatTimeRange(match.time)}</strong>
                </div>
            </div>

            <div className="match-card-details">
                <p>
                    <strong>Location</strong>
                    <span>{match.location}</span>
                </p>

                <p>
                    <strong>Players</strong>
                    <span>{match.currentPlayers} / {match.maxPlayers}</span>
                </p>

                <p>
                    <strong>Organizer</strong>
                    <span>{match.organizer}</span>
                </p>
            </div>

            <div className="match-card-actions">
                {isPlayer ? (
                    <>
                        {isCreator && (
                            <Button
                                className="button-full"
                                onClick={() => onEditMatch(match)}
                            >
                                Edit Match
                            </Button>
                        )}

                        {match.joined ? (
                            <Button
                                className="button-full"
                                onClick={() => onLeaveMatch(match.id)}
                            >
                                Leave Match
                            </Button>
                        ) : (
                            <Button
                                className="button-full"
                                onClick={() => onJoinMatch(match.id)}
                                disabled={match.currentPlayers >= match.maxPlayers}
                            >
                                {buttonText}
                            </Button>
                        )}
                    </>
                ) : (
                    <Button
                        className="button-full"
                        onClick={() => onCancelMatch(match.id)}
                    >
                        Cancel Match
                    </Button>
                )}
            </div>
        </div>
    );
}

export default MatchCard;
