import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function CreateEvent() {
  const [form, setForm] = useState({
    name: "",
    date: "",
    venue: "",
    totalSeats: "",
    description: "",
    imageUrl: "",
  });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/event", { ...form, totalSeats: Number(form.totalSeats) });
      navigate("/events");
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not connect to the server");
    }
  };

  return (
    <div>
      <h2>Create Event</h2>
      <form onSubmit={handleSubmit}>
        <input name="name" placeholder="Event name" onChange={handleChange} required />
        <br />
        <input name="date" type="date" onChange={handleChange} required />
        <br />
        <input name="venue" placeholder="Venue" onChange={handleChange} required />
        <br />
        <input name="totalSeats" type="number" min="1" placeholder="Total seats" onChange={handleChange} required />
        <br />
        <input name="imageUrl" placeholder="Image link (optional, https://...)" onChange={handleChange} />
        <br />
        <textarea
          name="description"
          placeholder="Description (optional, max 500 characters)"
          maxLength={500}
          rows={4}
          onChange={handleChange}
        />
        <br />
        <button type="submit">Create Event</button>
      </form>
      <p>{message}</p>
    </div>
  );
}

export default CreateEvent;