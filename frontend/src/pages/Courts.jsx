import { useState, useEffect } from "react";
import CourtList from "../components/CourtList";
import "./Courts.css";

function Courts() {
    const [courts, setCourts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetch("http://localhost:8080/api/courts")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch courts");
                }
                return response.json();
            })
            .then((data) => {
                setCourts(data);
                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return <main className="courts-page"><p className="status-msg">Loading courts...</p></main>;
    }

    if (error) {
        return <main className="courts-page"><p className="status-msg error">Error: {error}</p></main>;
    }

    return (
        <main className="courts-page">
            <header className="courts-header">
                <h1>Available Courts</h1>
                <p>Browse and check real-time availability for local sports facilities.</p>
            </header>
            <CourtList courts={courts} />
        </main>
    );
}

export default Courts;
