import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Ticket, CalendarDays, MapPin } from "lucide-react";

import Navbar from "../components/Navbar";
import api from "../services/api";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [cancelId, setCancelId] = useState(null);

  const fetchBookings = async () => {
    try {
      const response = await api.get("/bookings/me");

      setBookings(response.data.bookings);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const cancelBooking = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setCancelId(id);
      setError("");
      setMessage("");

      await api.post("/bookings/" + id + "/cancel");

      setMessage("Booking cancelled successfully.");

      await fetchBookings();
    } catch (error) {
      setError(error.response?.data?.message || "Cancellation failed");
    } finally {
      setCancelId(null);
    }
  };

  return (
    <div>
      <Navbar />

      <main className="page-container">
        <div className="section-heading">
          <div>
            <p className="eyebrow green">YOUR EXPERIENCES</p>

            <h2>My bookings</h2>
          </div>

          <Link to="/events" className="text-link">
            Explore events
          </Link>
        </div>

        {message && <p className="success">{message}</p>}

        {error && <p className="error">{error}</p>}

        {loading && <p className="empty-state">Loading bookings...</p>}

        {!loading && !error && bookings.length === 0 && (
          <div className="empty-state">
            <Ticket size={55} className="mx-auto mb-5" />

            <h3>No tickets yet</h3>

            <p className="mb-5">Discover something exciting to attend.</p>

            <Link to="/events" className="primary-btn">
              Explore events
            </Link>
          </div>
        )}

        <div className="space-y-6">
          {bookings.map((booking) => {
            const event = booking.eventId;

            const canCancel =
              booking.status === "confirmed" &&
              event &&
              new Date(event.dateTime) > new Date();

            return (
              <div className="ticket-card" key={booking._id}>
                <div className="ticket-details">
                  <span className={"status " + booking.status}>
                    {booking.status}
                  </span>

                  <h3>{event?.name || "Event unavailable"}</h3>

                  <p>
                    <MapPin size={17} />
                    {event?.venue || "Venue unavailable"}
                  </p>

                  {event && (
                    <p>
                      <CalendarDays size={17} />

                      {new Date(event.dateTime).toLocaleString()}
                    </p>
                  )}

                  <p>
                    <Ticket size={17} />
                    {booking.tickets} tickets
                  </p>

                  <small>BOOKING ID · {booking._id.slice(-8)}</small>
                </div>

                <div className="ticket-price">
                  <span>Total amount</span>

                  <h3>₹{booking.totalPrice}</h3>

                  {canCancel && (
                    <button
                      className="danger-btn"
                      disabled={cancelId === booking._id}
                      onClick={() => cancelBooking(booking._id)}
                    >
                      {cancelId === booking._id
                        ? "Cancelling..."
                        : "Cancel booking"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default MyBookings;
