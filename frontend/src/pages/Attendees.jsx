import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from "../api";

function Attendees() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/event/${id}/attendees`);
        setData(res.data);
        setMessage("");
      } catch (err) {
        setMessage(err.response?.data?.message || "Could not load attendees");
      }
    };
    load();
  }, [id]);

  const downloadCsv = async () => {
    try {
      const res = await api.get(`/event/${id}/attendees.csv`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${data?.event.name || "event"}-attendees.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setMessage("Could not download the CSV");
    }
  };

  const checkedIn = data ? data.attendees.filter((a) => a.checkedIn).length : 0;

  return (
    <div>
      <h2>Attendees</h2>
      <p>{message}</p>
      {data && (
        <>
          <h3>{data.event.name}</h3>
          <p className="muted">
            Booked {data.event.bookedSeats} / {data.event.totalSeats} | Checked in {checkedIn}
          </p>
          <button className="btn-sm" onClick={downloadCsv}>Download CSV</button>

          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Name</th><th>Email</th><th>Booked</th><th>Status</th></tr>
              </thead>
              <tbody>
                {data.attendees.map((a, i) => (
                  <tr key={i}>
                    <td>{a.name}</td>
                    <td>{a.email}</td>
                    <td>{new Date(a.bookedAt).toLocaleDateString("en-IN")}</td>
                    <td>
                      <span className={a.checkedIn ? "badge" : "badge soldout"}>
                        {a.checkedIn ? "Checked in" : "Not yet"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.attendees.length === 0 && <p className="muted">No bookings yet</p>}
          </div>
        </>
      )}
    </div>
  );
}

export default Attendees;