import { useState, useEffect } from "react";
import { Pencil, Trash2, Plus, X } from "lucide-react";

import Navbar from "../components/Navbar";
import api from "../services/api";

const initialForm = {
  eventCode: "",
  name: "",
  venue: "",
  category: "concert",
  dateTime: "",
  ticketPrice: "",
  seatsAvailable: "",
};

function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [seatInputs, setSeatInputs] = useState({});

  const fetchEvents = async () => {
    try {
      const response = await api.get("/events");

      setEvents(response.data.events);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load events");
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const eventData = {
        ...formData,
        ticketPrice: Number(formData.ticketPrice),
        seatsAvailable: Number(formData.seatsAvailable),
        dateTime: new Date(formData.dateTime).toISOString(),
      };

      if (editId) {
        delete eventData.seatsAvailable;

        await api.put("/events/" + editId, eventData);

        setMessage("Event updated successfully.");
      } else {
        await api.post("/events", eventData);

        setMessage("Event created successfully.");
      }

      resetForm();

      await fetchEvents();
    } catch (error) {
      setError(error.response?.data?.message || "Unable to save event");
    } finally {
      setLoading(false);
    }
  };

  const editEvent = (event) => {
    const date = new Date(event.dateTime);

    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000,
    );

    setFormData({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: localDate.toISOString().slice(0, 16),
      ticketPrice: event.ticketPrice,
      seatsAvailable: event.seatsAvailable,
    });

    setEditId(event._id);

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const deleteEvent = async (id) => {
    if (!window.confirm("Delete this event?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await api.delete("/events/" + id);

      setMessage("Event deleted successfully.");

      if (editId === id) {
        resetForm();
      }

      await fetchEvents();
    } catch (error) {
      setError(error.response?.data?.message || "Unable to delete event");
    }
  };

  const addSeats = async (id) => {
    const seats = Number(seatInputs[id]);

    if (!Number.isSafeInteger(seats) || seats <= 0) {
      setError("Enter a valid number of seats.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await api.post("/events/" + id + "/add-seats", {
        seats: seats,
      });

      setMessage("Seats added successfully.");

      setSeatInputs({
        ...seatInputs,
        [id]: "",
      });

      await fetchEvents();
    } catch (error) {
      setError(error.response?.data?.message || "Unable to add seats");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />

      <main className="page-container">
        <div className="section-heading">
          <div>
            <p className="eyebrow green">ADMIN DASHBOARD</p>

            <h2>Manage events</h2>
          </div>

          <button
            className="primary-btn"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
          >
            <Plus size={18} />
            New event
          </button>
        </div>

        {error && <p className="error">{error}</p>}

        {message && <p className="success">{message}</p>}

        {showForm && (
          <form className="admin-form" onSubmit={handleSubmit}>
            <div className="flex justify-between mb-5">
              <h3 className="text-xl font-bold">
                {editId ? "Edit event" : "Create event"}
              </h3>

              <button type="button" onClick={resetForm} aria-label="Close form">
                <X size={22} />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label>Event code</label>

                <input
                  name="eventCode"
                  placeholder="EVT101"
                  value={formData.eventCode}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Event name</label>

                <input
                  name="name"
                  placeholder="Music Concert"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Venue</label>

                <input
                  name="venue"
                  placeholder="Hyderabad"
                  value={formData.venue}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Category</label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                >
                  <option value="concert">Concert</option>
                  <option value="sports">Sports</option>
                  <option value="conference">Conference</option>
                  <option value="theatre">Theatre</option>
                </select>
              </div>

              <div>
                <label>Date and time</label>

                <input
                  type="datetime-local"
                  name="dateTime"
                  value={formData.dateTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Ticket price (₹)</label>

                <input
                  type="number"
                  name="ticketPrice"
                  min="0"
                  step="0.01"
                  value={formData.ticketPrice}
                  onChange={handleChange}
                  required
                />
              </div>

              {!editId && (
                <div>
                  <label>Available seats</label>

                  <input
                    type="number"
                    name="seatsAvailable"
                    min="0"
                    value={formData.seatsAvailable}
                    onChange={handleChange}
                    required
                  />
                </div>
              )}
            </div>

            <button className="primary-btn mt-6" disabled={loading}>
              {editId ? "Update event" : "Create event"}
            </button>
          </form>
        )}

        <div className="space-y-4">
          {events.length === 0 && (
            <div className="empty-state">
              Create your first event to get started.
            </div>
          )}

          {events.map((event) => (
            <div key={event._id} className="admin-card">
              <div>
                <span className="eyebrow green">{event.eventCode}</span>

                <h3>{event.name}</h3>

                <p className="text-gray-500 text-sm">{event.venue}</p>

                <p className="text-gray-500 text-sm mt-2">
                  {new Date(event.dateTime).toLocaleString()}
                </p>

                <p className="font-semibold mt-3">
                  ₹{event.ticketPrice}
                  {" · "}
                  {event.seatsAvailable} seats
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <button
                    className="outline-btn"
                    onClick={() => editEvent(event)}
                  >
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    className="danger-btn"
                    onClick={() => deleteEvent(event._id)}
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    placeholder="Seats"
                    aria-label="Seats to add"
                    className="seat-input"
                    value={seatInputs[event._id] || ""}
                    onChange={(e) =>
                      setSeatInputs({
                        ...seatInputs,
                        [event._id]: e.target.value,
                      })
                    }
                  />

                  <button
                    className="primary-btn"
                    disabled={loading}
                    onClick={() => addSeats(event._id)}
                  >
                    Add seats
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
