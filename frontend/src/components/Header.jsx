import { Link } from "react-router-dom";
import "./Header.css";

function Header({ selectedAccount, onAccountChange }) {
    const testAccounts = [
        { id: 1, name: "Sarah", accountType: "PLAYER"},
        { id: 4, name: "Alex", accountType: "PLAYER"},
        { id: 2, name: "Test Facility Manager", accountType: "FACILITY_MANAGER"},
    ];

    function handleAccountChange(event) {
        const selected = testAccounts.find(
            (account) =>
                `${account.accountType}-${account.id}` === event.target.value
        );

        onAccountChange(selected);
    }
    return (
        <header className="header">
            <Link to="/" className="logo">
                CourtConnect
            </Link>

            <nav className="navigation">
                {selectedAccount.accountType === "PLAYER" ? (
                    <>
                        <Link to="/">Home</Link>
                        <Link to="/matches">Matches</Link>
                        <Link to="/courts">Courts</Link>
                        <Link to="/about">About</Link>
                        <Link to="/profile">Profile</Link>
                    </>
                ) : (
                    <>
                        <Link to="/dashboard">Dashboard</Link>
                        <Link to="/matches">Matches</Link>
                        <Link to="/about">About</Link>
                        <Link to="/profile">Profile</Link>
                    </>
                )}
            </nav>

            <div className="test-account-selector">
                <label htmlFor="test-account">Test Account:</label>

                <select
                    id="test-account"
                    value={`${selectedAccount.accountType}-${selectedAccount.id}`}
                    onChange={handleAccountChange}
                >
                    {testAccounts.map((account) => (
                        <option
                            key={`${account.accountType}-${account.id}`}
                            value={`${account.accountType}-${account.id}`}
                        >
                            {account.name} ({account.accountType.replace("_", " ")})
                        </option>
                    ))}
                </select>
            </div>
        </header>
    );
}

export default Header;