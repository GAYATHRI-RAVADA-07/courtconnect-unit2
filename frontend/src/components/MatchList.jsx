import MatchCard from "./MatchCard";
import "./MatchList.css";



function MatchList({
                     games,
                     selectedAccount,
                     onJoinMatch,
                     onLeaveMatch,
                     onCancelMatch,
                     onEditMatch,

                   }) {
  return (
    <div className="match-grid">
      {/* Render each match using the reusable MatchCard component */}
      {games.map((game) => (
          <MatchCard
              key={game.id}
              match={game}
              selectedAccount={selectedAccount}
              onJoinMatch={onJoinMatch}
              onCancelMatch={onCancelMatch}
              onLeaveMatch={onLeaveMatch}
              onEditMatch={onEditMatch}
          />
      ))}
    </div>
  );
}

export default MatchList;
