import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  CalendarDays,
  Ticket,
  IndianRupee,
  CircleX,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import api from "../services/api";
import Navbar from "../components/Navbar";
import "./Dashboard.css";

function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user"));

  const isAdmin = user.role === "admin";

  const [bookings, setBookings] = useState([]);
  const [summary, setSummary] = useState({});
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      if (isAdmin) {
        const response = await api.get("/bookings/all");

        setBookings(response.data.bookings);
        setSummary(response.data);
      } else {
        const response = await api.get("/bookings/me");

        const data = response.data.bookings;

        setBookings(data);

        let totalSpent = 0;
        let upcomingBookings = 0;
        let cancelledBookings = 0;

        for (const booking of data) {
          if (booking.status === "confirmed") {
            totalSpent += Math.round(booking.totalPrice * 100);

            if (
              booking.eventId &&
              new Date(booking.eventId.dateTime) > new Date()
            ) {
              upcomingBookings++;
            }
          }

          if (booking.status === "cancelled") {
            cancelledBookings++;
          }
        }

        setSummary({
          totalBookings: data.length,
          totalSpent: totalSpent / 100,
          upcomingBookings,
          cancelledBookings,
        });
      }
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getDashboard();
  }, [isAdmin]);

  const filteredBookings = bookings.filter((booking) => {
    if (filter === "all") {
      return true;
    }

    return booking.status === filter;
  });

  const formatPrice = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });
  };

  return (
    <>
      <Navbar />

      <main className="dashboard-page">
        <section className="dashboard-welcome">
          <div>
            <p className="dashboard-label">
              {isAdmin ? "ADMIN DASHBOARD" : "MY DASHBOARD"}
            </p>

            <h1>Welcome back, {user.name}!</h1>

            <p>
              {isAdmin
                ? "Here's how your events are performing."
                : "Your next experience is waiting for you."}
            </p>
          </div>

          <Link
            to={isAdmin ? "/admin" : "/events"}
            className="dashboard-action"
          >
            {isAdmin ? "Manage Events" : "Explore Events"}

            <ArrowRight size={18} />
          </Link>
        </section>

        {loading && <p className="dashboard-message">Loading dashboard...</p>}

        {error && <p className="dashboard-error">{error}</p>}

        {!loading && !error && (
          <>
            <section className="dashboard-stats">
              <div className="stat-card">
                <div className="stat-icon green-icon">
                  <CalendarDays size={23} />
                </div>

                <p>{isAdmin ? "Total Events" : "Total Bookings"}</p>

                <h2>{isAdmin ? summary.totalEvents : summary.totalBookings}</h2>
              </div>

              <div className="stat-card">
                <div className="stat-icon blue-icon">
                  <Ticket size={23} />
                </div>

                <p>{isAdmin ? "Tickets Sold" : "Upcoming Bookings"}</p>

                <h2>
                  {isAdmin ? summary.ticketsSold : summary.upcomingBookings}
                </h2>
              </div>

              <div className="stat-card">
                <div className="stat-icon red-icon">
                  <CircleX size={23} />
                </div>

                <p>Cancelled Bookings</p>

                <h2>{summary.cancelledBookings}</h2>
              </div>

              <div className="stat-card revenue-card">
                <div className="stat-icon gold-icon">
                  <IndianRupee size={23} />
                </div>

                <p>{isAdmin ? "Booking Revenue" : "Total Booking Value"}</p>

                <h2>
                  {formatPrice(
                    isAdmin ? summary.totalRevenue : summary.totalSpent,
                  )}
                </h2>
              </div>
            </section>

            <section className="booking-history">
              <div className="history-heading">
                <div>
                  <h2>{isAdmin ? "All Bookings" : "My Booking History"}</h2>

                  <p>{filteredBookings.length} bookings</p>
                </div>

                <div className="history-actions">
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    aria-label="Filter bookings"
                  >
                    <option value="all">All bookings</option>

                    <option value="confirmed">Confirmed</option>

                    <option value="cancelled">Cancelled</option>
                  </select>

                  <button onClick={getDashboard} aria-label="Refresh dashboard">
                    <RefreshCw size={18} />
                  </button>
                </div>
              </div>

              {filteredBookings.length === 0 ? (
                <div className="dashboard-empty">
                  <Ticket size={42} />

                  <h3>No bookings found</h3>

                  <p>Your booking details will appear here.</p>
                </div>
              ) : (
                <div className="dashboard-table-wrapper">
                  <table className="dashboard-table">
                    <thead>
                      <tr>
                        {isAdmin && <th>Customer</th>}
                        <th>Event</th>
                        <th>Booked On</th>
                        <th>Tickets</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredBookings.map((booking) => (
                        <tr key={booking._id}>
                          {isAdmin && (
                            <td>
                              <strong>
                                {booking.userId?.name || "Unknown user"}
                              </strong>

                              <small>{booking.userId?.email}</small>
                            </td>
                          )}

                          <td>
                            <strong>
                              {booking.eventId?.name || "Event unavailable"}
                            </strong>

                            <small>{booking.eventId?.venue}</small>
                          </td>

                          <td>
                            {booking.bookedAt
                              ? new Date(booking.bookedAt).toLocaleDateString(
                                  "en-IN",
                                )
                              : "—"}
                          </td>

                          <td>{booking.tickets}</td>

                          <td>{formatPrice(booking.totalPrice)}</td>

                          <td>
                            <span className={"booking-badge " + booking.status}>
                              {booking.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {!isAdmin && (
                <Link to="/bookings" className="manage-bookings-link">
                  Manage my bookings
                  <ArrowRight size={16} />
                </Link>
              )}
            </section>
          </>
        )}
      </main>
    </>
  );
}

export default Dashboard;
