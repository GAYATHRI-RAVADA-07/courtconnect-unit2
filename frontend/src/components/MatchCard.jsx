
import Button from "./Button";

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
            <h3>{match.sport}</h3>

            <p>Location: {match.location}</p>
            <p>Date: {match.date}</p>
            <p>Time: {match.time}</p>
            <p>Skill Level: {match.skillLevel}</p>
            <p>Players: {match.currentPlayers} / {match.maxPlayers}</p>
            <p>Organizer: {match.organizer}</p>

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
    );
}

export default MatchCard;
