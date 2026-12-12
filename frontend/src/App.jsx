import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState } from "react";
import Header from "./components/Header";
import Home from "./pages/Home";
import About from "./pages/About";
import Courts from "./pages/Courts";
import Matches from "./pages/Matches";
import Profile from "./pages/Profile";
import "./App.css";
import Footer from "./components/Footer";
import FacilityManagerDashboard from "./pages/facility-manager/FacilityManagerDashboard";

function App() {
    const [selectedAccount, setSelectedAccount] = useState({
        id: 1,
        name: "Sarah",
        accountType: "PLAYER",
    });
  return (
    <BrowserRouter>
      <Header
        selectedAccount={selectedAccount}
        onAccountChange={setSelectedAccount}
      />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/about" element={<About />} />

        <Route path="/courts" element={<Courts />} />

        <Route
            path="/matches"
            element={<Matches selectedAccount={selectedAccount} />}
        />

        <Route
            path="/profile"
            element={<Profile selectedAccount={selectedAccount}/>}
        />

        <Route
            path = "/dashboard"
            element={
                <FacilityManagerDashboard selectedAccount={selectedAccount}/>
            }
        />

      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
