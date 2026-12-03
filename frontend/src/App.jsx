import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { beep } from "./sound";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Events from "./pages/Events";
import MyTickets from "./pages/MyTickets";
import CreateEvent from "./pages/CreateEvent";
import Scan from "./pages/Scan";
import Attendees from "./pages/Attendees";

function App() {
  useEffect(() => {
    const onClick = (e) => {
      if (e.target.closest("button")) beep();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/events"
          element={
            <ProtectedRoute>
            <Events />
            </ProtectedRoute>
         }
       />

        <Route
          path="/my-tickets"
          element={
            <ProtectedRoute roles={["student"]}>
              <MyTickets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-event"
          element={
            <ProtectedRoute roles={["organizer"]}>
              <CreateEvent />
            </ProtectedRoute>
          }
        />
        <Route
          path="/scan"
          element={
            <ProtectedRoute roles={["organizer"]}>
              <Scan />
            </ProtectedRoute>
          }
        />
        <Route
          path="/attendees/:id"
          element={
            <ProtectedRoute roles={["organizer"]}>
              <Attendees />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;