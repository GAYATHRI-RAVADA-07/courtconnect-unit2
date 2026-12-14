import CourtCard from "./CourtCard";
import "./CourtList.css";

function CourtList({ courts, onEditCourt, editingCourtId, editForm }) {
  return (
    <div className="court-grid">
      {courts.map((court) => (
          <CourtCard
              key={court.id}
              court={court}
              onEditCourt={onEditCourt}
              isEditing={editingCourtId === court.id}
              editForm={editForm}
          />
      ))}
    </div>
  );
}

export default CourtList;
