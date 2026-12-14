import "./EditCourtForm.css";

function EditCourtForm({
                           courtName,
                           setCourtName,
                           sport,
                           setSport,
                           location,
                           setLocation,
                           formError,
                           onSubmit,
                           onCancel,
                       }) {
    return (
        <form className="edit-court-form" onSubmit={onSubmit}>
            {formError && <p className="form-error">{formError}</p>}

            <h3>Edit Court</h3>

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
                Update Court
            </button>

            <button type="button" className="btn-secondary" onClick={onCancel}>
                Cancel
            </button>
        </form>
    );
}

export default EditCourtForm;