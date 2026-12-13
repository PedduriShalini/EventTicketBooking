import {
  Music,
  Trophy,
  Mic,
  Drama,
  CalendarDays,
  MapPin,
  ArrowUpRight,
  Ticket,
} from "lucide-react";

function EventCard({ event, onBook }) {
  const category = event.category.toLowerCase();

  const soldOut = event.seatsAvailable <= 0;

  const eventDate = new Date(event.dateTime);

  const pastEvent = eventDate <= new Date();

  const user = JSON.parse(localStorage.getItem("user"));

  const getIcon = () => {
    if (category === "concert") {
      return <Music size={85} />;
    }

    if (category === "sports") {
      return <Trophy size={85} />;
    }

    if (category === "conference") {
      return <Mic size={85} />;
    }

    if (category === "theatre") {
      return <Drama size={85} />;
    }

    return <Ticket size={85} />;
  };

  return (
    <article className="event-card">
      <div className={"event-art " + category}>
        <span className="category-tag">{event.category}</span>

        <div className="event-symbol">{getIcon()}</div>

        <span className="art-caption">GATHER / LIVE EXPERIENCE</span>
      </div>

      <div className="event-content">
        <div className="flex justify-between items-center gap-2 text-xs">
          <span className="flex items-center gap-1">
            <CalendarDays size={15} />

            {eventDate.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>

          <span className={soldOut ? "text-red-600" : "text-emerald-700"}>
            {soldOut ? "Sold out" : event.seatsAvailable + " seats left"}
          </span>
        </div>

        <h3>{event.name}</h3>

        <p className="flex items-center gap-1 text-gray-500 text-sm">
          <MapPin size={16} />

          {event.venue}
        </p>

        <p className="text-sm text-gray-500 mt-2">
          {eventDate.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>

        <div className="card-bottom">
          <div>
            <small>FROM</small>
            <h4>₹{event.ticketPrice}</h4>
          </div>

          {user?.role === "user" && (
            <button
              className="primary-btn"
              disabled={soldOut || pastEvent}
              onClick={() => onBook(event)}
            >
              {soldOut || pastEvent ? "Unavailable" : "Book ticket"}

              {!soldOut && !pastEvent && <ArrowUpRight size={17} />}
            </button>
          )}

          {user?.role === "admin" && (
            <span className="bg-emerald-50 text-emerald-800 px-3 py-2 rounded-lg text-sm font-semibold">
              {event.eventCode}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default EventCard;
