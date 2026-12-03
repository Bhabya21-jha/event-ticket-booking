import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import Spinner from "../components/Spinner";
import Toast from "../components/Toast";

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: "", type: "info" });
  const role = localStorage.getItem("role");

  const loadEvents = async () => {
    try {
      const res = await api.get("/event");
      setEvents(res.data);
    } catch {
      setToast({ message: "Could not load events", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const bookTicket = async (id) => {
    try {
      const res = await api.post(`/ticket/book/${id}`);
      setToast({ message: res.data.message, type: "success" });
      loadEvents(); // refresh the seat count
    } catch (err) {
      setToast({
        message: err.response?.data?.message || "Could not connect to the server",
        type: "error",
      });
    }
  };

  return (
    <div>
      <h2>Events</h2>

      {loading && <Spinner text="Loading events... the server may take a moment to wake up" />}
      {!loading && events.length === 0 && <p className="muted">No upcoming events</p>}

      <div className="grid">
        {events.map((event) => {
          const left = event.totalSeats - event.bookedSeats;
          return (
            <div className="card" key={event._id}>
              {event.imageUrl && (
                <img className="event-img" src={event.imageUrl} alt={event.name} loading="lazy" />
              )}
              <h3>{event.name}</h3>
              <p className="muted">
                📅 {new Date(event.date).toLocaleDateString("en-IN")}
              </p>
              <p className="muted">📍 {event.venue}</p>
              {event.description && <p className="desc">{event.description}</p>}
              <span className={left > 0 ? "badge" : "badge soldout"}>
                {left > 0 ? `${left} seats left` : "Sold out"}
              </span>
              <br />
              {role === "student" && (
                <button disabled={left === 0} onClick={() => bookTicket(event._id)}>
                  {left === 0 ? "Sold out" : "Book Ticket"}
                </button>
              )}
              {role === "organizer" && (
                <Link to={`/attendees/${event._id}`}>
                  <button className="btn-sm">View attendees</button>
                </Link>
              )}
            </div>
          );
        })}
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />
    </div>
  );
}

export default Events;