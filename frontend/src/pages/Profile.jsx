import { useState, useEffect } from "react";
import "./Profile.css";

function Profile({ selectedAccount }) {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isEditing, setIsEditing] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        skillLevel: "",
        phone: "",
        aboutMe: ""
    });

    useEffect(() => {
        if (!selectedAccount) {
            setProfile(null);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");
        setProfile(null);
        setIsEditing(false);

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

                setFormData({
                    name: data.name || "",
                    skillLevel: data.skillLevel || "",
                    phone: data.phone || "",
                    aboutMe: data.aboutMe || ""
                });

                setIsEditing(false);
                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            });
    }, [selectedAccount]);

    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    const handleCancelEdit = () => {
        setFormData({
            name: profile.name || "",
            skillLevel: profile.skillLevel || "",
            phone: profile.phone || "",
            aboutMe: profile.aboutMe || ""
        });

        setError("");
        setIsEditing(false);
    };

    const handleSaveProfile = async (event) => {
        event.preventDefault();
        setError("");

        try {
            const response = await fetch(
                `http://localhost:8080/api/player-profiles/${profile.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(formData)
                }
            );

            if (!response.ok) {
                throw new Error("Failed to update profile");
            }

            const updatedProfile = await response.json();

            setProfile(updatedProfile);
            setFormData({
                name: updatedProfile.name || "",
                skillLevel: updatedProfile.skillLevel || "",
                phone: updatedProfile.phone || "",
                aboutMe: updatedProfile.aboutMe || ""
            });

            setIsEditing(false);
        } catch (error) {
            setError(error.message);
        }
    };

    if (loading) {
        return <main className="profile-page">Loading profile...</main>;
    }

    if (error && !profile) {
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

            {error && <p className="profile-error">{error}</p>}

            {isEditing && isPlayer ? (
                <section className="profile-details">
                    <form className="profile-info profile-edit-form" onSubmit={handleSaveProfile}>
                        <h2>Edit Profile</h2>

                        <label htmlFor="name">Name</label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            value={formData.name}
                            onChange={handleInputChange}
                            required
                        />

                        <label htmlFor="skillLevel">Skill Level</label>
                        <select
                            id="skillLevel"
                            name="skillLevel"
                            value={formData.skillLevel}
                            onChange={handleInputChange}
                            required
                        >
                            <option value="">Select skill level</option>
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                        </select>

                        <label htmlFor="phone">Phone</label>
                        <input
                            id="phone"
                            name="phone"
                            type="tel"
                            value={formData.phone}
                            onChange={handleInputChange}
                        />

                        <label htmlFor="aboutMe">About Me</label>
                        <textarea
                            id="aboutMe"
                            name="aboutMe"
                            value={formData.aboutMe}
                            onChange={handleInputChange}
                            rows="4"
                        />

                        <button type="submit" className="btn-primary">
                            Save Changes
                        </button>

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={handleCancelEdit}
                        >
                            Cancel
                        </button>
                    </form>
                </section>
            ) : (
                <section className="profile-details">
                    <div className="profile-info">
                        <h2>Contact Information</h2>

                        <p>
                            <strong>Email:</strong>{" "}
                            {profile.user?.email || "Not available"}
                        </p>

                        <p>
                            <strong>Phone:</strong>{" "}
                            {profile.phone || "Not available"}
                        </p>
                    </div>

                    {isPlayer && (
                        <div className="profile-info about-me">
                            <h2>About Me</h2>
                            <p>{profile.aboutMe || "No information added yet."}</p>
                        </div>
                    )}
                </section>
            )}

            {isPlayer && !isEditing && (
                <div className="profile-edit-actions">
                    <button
                        type="button"
                        className="btn-primary"
                        onClick={() => setIsEditing(true)}
                    >
                        Edit Profile
                    </button>
                </div>
            )}

        </main>
    );
}

export default Profile;

