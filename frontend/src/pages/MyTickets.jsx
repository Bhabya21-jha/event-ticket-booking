import { useState, useEffect } from "react";
import api from "../api";

// The event day runs until 23:59:59 India time (18:29:59 UTC on the stored date)
const hasEnded = (date) => {
  const end = new Date(date);
  end.setUTCHours(18, 29, 59, 999);
  return Date.now() > end.getTime();
};

function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [message, setMessage] = useState("Loading...");

  const loadTickets = async () => {
    try {
      const res = await api.get("/ticket/my");
      setTickets(res.data);
      setMessage(res.data.length === 0 ? "You have no tickets yet" : "");
    } catch (err) {
      setMessage(
        err.response?.status === 401
          ? "Please log in first"
          : "Could not load tickets"
      );
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const cancelTicket = async (id) => {
    if (!window.confirm("Cancel this ticket? Your seat will be released.")) return;
    try {
      const res = await api.delete(`/ticket/${id}`);
      await loadTickets();
      setMessage(res.data.message);
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not connect to the server");
    }
  };

  return (
    <div>
      <h2>My Tickets</h2>
      <p>{message}</p>
      <div className="grid">
        {tickets.map((ticket) => {
          const expired = !ticket.isUsed && ticket.eventId && hasEnded(ticket.eventId.date);
          return (
            <div className="card ticket" key={ticket._id}>
              <h3>{ticket.eventId?.name}</h3>
              <p className="muted">📍 {ticket.eventId?.venue}</p>
              <p className="muted">
                📅 {ticket.eventId ? new Date(ticket.eventId.date).toLocaleDateString("en-IN") : ""}
              </p>
              <span className={ticket.isUsed || expired ? "badge soldout" : "badge"}>
                {ticket.isUsed ? "Used" : expired ? "Expired" : "Valid"}
              </span>
              <br />
              {!ticket.isUsed && !expired && (
                <>
                  <img className="qr" src={ticket.qr} alt="Ticket QR code" />
                  <br />
                  <button className="btn-sm btn-danger" onClick={() => cancelTicket(ticket._id)}>
                    Cancel ticket
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MyTickets;