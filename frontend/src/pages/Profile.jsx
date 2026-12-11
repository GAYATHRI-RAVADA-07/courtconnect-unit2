
import { useState, useEffect } from "react";
import "./Profile.css";

function Profile({ selectedAccount }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedAccount) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setProfile(null);

    const endpoint =
        selectedAccount.accountType === "PLAYER"
            ? "player-profiles"
            : "facility-manager-profiles";

    fetch(
        `http://localhost:8080/api/${endpoint}/user/${selectedAccount.id}`
    )
        .then((response) => {
          if (!response.ok) {
            throw new Error("Failed to load profile");
          }
          return response.json();
        })
        .then((data) => {
          setProfile(data);
          setLoading(false);
        })
        .catch((error) => {
          setError(error.message);
          setLoading(false);
        });
  }, [selectedAccount]);

  if (loading) {
    return <main className="profile-page">Loading profile...</main>;
  }

  if (error) {
    return <main className="profile-page">Error: {error}</main>;
  }

  if (!profile) {
    return (
        <main className="profile-page">
          <h1>No profile available</h1>
        </main>
    );
  }

  const isPlayer = selectedAccount.accountType === "PLAYER";
  const name = isPlayer ? profile.name : profile.user?.name;

  return (
      <main className="profile-page">
        <section className="profile-card">
          <div className="profile-avatar">
            <span>{name?.charAt(0).toUpperCase()}</span>
          </div>

          <h1>{name || "User"}</h1>

          {isPlayer && (
              <p className="profile-skill">
                Skill Level: {profile.skillLevel}
              </p>
          )}

          {!isPlayer && <p>Facility Manager</p>}
        </section>

        <section className="profile-details">
          <div className="profile-info">
            <h2>Contact Information</h2>

            <p>
              <strong>Email:</strong>{" "}
              {profile.user?.email || "Not available"}
            </p>

            <p>
              <strong>Phone:</strong> {profile.phone}
            </p>
          </div>

          {isPlayer && (
              <div className="profile-info about-me">
                <h2>About Me</h2>
                <p>{profile.aboutMe || "No information added yet."}</p>
              </div>
          )}
        </section>
      </main>
  );
}

export default Profile;
