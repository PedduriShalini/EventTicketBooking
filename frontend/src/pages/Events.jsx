import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, X, Minus, Plus, Ticket } from "lucide-react";

import Navbar from "../components/Navbar";
import EventCard from "../components/EventCard";
import api from "../services/api";

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");

  const initialFilters = {
    name: "",
    venue: "",
    category: "",
    from: "",
    to: "",
    minPrice: "",
    maxPrice: "",
  };

  const [filters, setFilters] = useState(initialFilters);

  const fetchEvents = async (params = {}) => {
    try {
      setLoading(true);
      setError("");

      const url = Object.keys(params).length > 0 ? "/events/search" : "/events";

      const response = await api.get(url, { params });

      setEvents(response.data.events);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const getFilters = () => {
    const params = {};

    for (const key in filters) {
      if (filters[key] !== "") {
        params[key] = filters[key];
      }
    }

    if (params.from) {
      params.from = new Date(params.from + "T00:00:00").toISOString();
    }

    if (params.to) {
      params.to = new Date(params.to + "T23:59:59.999").toISOString();
    }

    return params;
  };

  const handleSearch = (e) => {
    e.preventDefault();

    setSuccess("");

    fetchEvents(getFilters());
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setSuccess("");
    fetchEvents();
  };

  const openBooking = (event) => {
    setSelectedEvent(event);
    setBookingError("");
    setTickets(1);
    setSuccess("");
  };

  const handleBooking = async () => {
    try {
      setBookingLoading(true);
      setBookingError("");

      await api.post("/events/" + selectedEvent._id + "/book", {
        tickets: tickets,
      });

      setSelectedEvent(null);

      setSuccess("Your tickets have been booked successfully.");

      await fetchEvents(getFilters());
    } catch (error) {
      setBookingError(
        error.response?.data?.message || "Unable to book tickets",
      );
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div>
      <Navbar />

      <main className="page-container">
        <section className="hero">
          <div className="hero-content">
            <p className="eyebrow">YOUR NEXT EXPERIENCE AWAITS</p>

            <h1>
              Go out.
              <br />
              Make memories<span className="gold">.</span>
            </h1>

            <p className="hero-description">
              Discover events, book your tickets and make plans worth looking
              forward to.
            </p>
          </div>

          <div className="hero-ticket" aria-hidden="true">
            <p>GATHER / ADMIT ONE</p>

            <div className="ticket-line"></div>

            <h2>
              LIVE
              <br />
              MOMENTS.
            </h2>

            <div className="ticket-line"></div>

            <div className="barcode"></div>
          </div>

          <div className="hero-star" aria-hidden="true">
            ✳
          </div>
        </section>

        <div className="section-heading">
          <div>
            <p className="eyebrow green">WHAT'S ON</p>

            <h2>Explore events</h2>
          </div>

          <span className="count-badge">{events.length} events</span>
        </div>

        <form className="filter-box" onSubmit={handleSearch}>
          <div>
            <label>Event name</label>
            <input
              name="name"
              placeholder="Search event"
              value={filters.name}
              onChange={handleChange}
            />
          </div>

          <div>
            <label>Venue</label>
            <input
              name="venue"
              placeholder="Search venue"
              value={filters.venue}
              onChange={handleChange}
            />
          </div>

          <div>
            <label>Category</label>

            <select
              name="category"
              value={filters.category}
              onChange={handleChange}
            >
              <option value="">All categories</option>
              <option value="concert">Concert</option>
              <option value="sports">Sports</option>
              <option value="conference">Conference</option>
              <option value="theatre">Theatre</option>
            </select>
          </div>

          <div>
            <label>From</label>

            <input
              type="date"
              name="from"
              value={filters.from}
              onChange={handleChange}
            />
          </div>

          <div>
            <label>To</label>

            <input
              type="date"
              name="to"
              value={filters.to}
              onChange={handleChange}
            />
          </div>

          <div>
            <label>Min price</label>

            <input
              type="number"
              name="minPrice"
              min="0"
              placeholder="₹ 0"
              value={filters.minPrice}
              onChange={handleChange}
            />
          </div>

          <div>
            <label>Max price</label>

            <input
              type="number"
              name="maxPrice"
              min="0"
              placeholder="₹ 5000"
              value={filters.maxPrice}
              onChange={handleChange}
            />
          </div>

          <div className="flex items-end gap-4">
            <button className="primary-btn">
              <Search size={17} />
              Search
            </button>

            <button
              type="button"
              className="text-link pb-3"
              onClick={clearFilters}
            >
              Clear
            </button>
          </div>
        </form>

        {error && <p className="error">{error}</p>}

        {success && (
          <div className="success">
            {success}{" "}
            <Link to="/bookings" className="text-link">
              View tickets
            </Link>
          </div>
        )}

        {loading && <p className="empty-state">Loading events...</p>}

        {!loading && !error && events.length === 0 && (
          <div className="empty-state">
            <Ticket size={40} className="mx-auto mb-4" />

            <h3>No events found</h3>

            <p>Try changing your search filters.</p>
          </div>
        )}

        {!loading && (
          <div className="events-grid">
            {events.map((event) => (
              <EventCard key={event._id} event={event} onBook={openBooking} />
            ))}
          </div>
        )}

        <footer className="footer">
          Gather · Event discovery and ticketing
        </footer>
      </main>

      {selectedEvent && (
        <div className="modal-background">
          <div
            className="booking-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Book tickets"
          >
            <div className="flex justify-between">
              <p className="eyebrow green">BOOK YOUR TICKETS</p>

              <button
                disabled={bookingLoading}
                onClick={() => setSelectedEvent(null)}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <h2 className="text-2xl font-bold mt-5">{selectedEvent.name}</h2>

            <p className="text-gray-500 mt-2">{selectedEvent.venue}</p>

            <p className="text-gray-500 mt-2">
              {new Date(selectedEvent.dateTime).toLocaleString()}
            </p>

            <div
              className="flex justify-between
                            items-center my-7"
            >
              <div>
                <p className="font-semibold">Number of tickets</p>

                <p className="text-sm text-gray-500">
                  ₹{selectedEvent.ticketPrice} each
                </p>
              </div>

              <div className="quantity">
                <button
                  disabled={tickets <= 1 || bookingLoading}
                  onClick={() => setTickets(tickets - 1)}
                  aria-label="Remove ticket"
                >
                  <Minus size={17} />
                </button>

                <strong>{tickets}</strong>

                <button
                  disabled={
                    tickets >= selectedEvent.seatsAvailable || bookingLoading
                  }
                  onClick={() => setTickets(tickets + 1)}
                  aria-label="Add ticket"
                >
                  <Plus size={17} />
                </button>
              </div>
            </div>

            <div className="booking-total">
              <span>Total amount</span>

              <strong>
                ₹{(tickets * selectedEvent.ticketPrice).toFixed(2)}
              </strong>
            </div>

            {bookingError && <p className="error">{bookingError}</p>}

            <button
              className="primary-btn w-full mt-6"
              onClick={handleBooking}
              disabled={bookingLoading}
            >
              {bookingLoading ? "Booking..." : "Confirm booking"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Events;
