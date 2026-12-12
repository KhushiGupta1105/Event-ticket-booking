import { useEffect, useMemo, useState } from "react";
import { CalendarDays, MapPin, Ticket, Search, LogIn, LogOut, UserRound, Plus, X, Sparkles } from "lucide-react";
import api from "./api";

const money = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
const dateText = (d) => new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function App() {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState("events");
  const [modal, setModal] = useState("");
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("");
  const [auth, setAuth] = useState({ name: "", email: "", password: "" });
  const [tickets, setTickets] = useState(1);
  const [eventForm, setEventForm] = useState({ event_code:"", name:"", venue:"", category:"concert", event_date:"", ticket_price:"", seats_available:"" });

  const loadEvents = async () => {
    try {
      const { data } = await api.get("/events");
      setEvents(data);
    } catch (e) { setMessage(e.response?.data?.message || "Could not load events. Is the backend running?"); }
  };
  const loadBookings = async () => {
    try { const { data } = await api.get("/events/bookings/me"); setBookings(data); }
    catch { setBookings([]); }
  };
  useEffect(() => { loadEvents(); }, []);
  useEffect(() => { if (user) loadBookings(); }, [user]);

  const visibleEvents = useMemo(() => events.filter(e =>
    (!category || e.category === category) &&
    `${e.name} ${e.venue} ${e.event_code}`.toLowerCase().includes(query.toLowerCase())
  ), [events, query, category]);

  const submitAuth = async (e) => {
    e.preventDefault();
    try {
      const endpoint = modal === "register" ? "/auth/register" : "/auth/login";
      const { data } = await api.post(endpoint, auth);
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
      }
      setMessage(data.message || "Welcome back!");
      setModal("");
      setAuth({ name:"", email:"", password:"" });
    } catch (err) { setMessage(err.response?.data?.message || "Request failed"); }
  };
  const logout = () => {
    localStorage.removeItem("token"); localStorage.removeItem("user");
    setUser(null); setBookings([]); setPage("events"); setMessage("You have logged out.");
  };
  const book = async () => {
    try {
      await api.post(`/events/${selected.id}/book`, { tickets: Number(tickets) });
      setMessage("Tickets booked successfully!");
      setModal(""); await loadEvents(); await loadBookings();
    } catch (e) { setMessage(e.response?.data?.message || "Booking failed"); }
  };
  const cancel = async (id) => {
    try { await api.post(`/events/bookings/${id}/cancel`); setMessage("Booking cancelled and seats restored."); await loadEvents(); await loadBookings(); }
    catch (e) { setMessage(e.response?.data?.message || "Cancellation failed"); }
  };
  const createEvent = async (e) => {
    e.preventDefault();
    try {
      await api.post("/events", { ...eventForm, ticket_price:Number(eventForm.ticket_price), seats_available:Number(eventForm.seats_available), event_date:eventForm.event_date.replace("T"," ") + ":00" });
      setMessage("Event created successfully."); setModal(""); loadEvents();
    } catch (err) { setMessage(err.response?.data?.message || "Could not create event"); }
  };

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={() => setPage("events")}><span className="brand-mark"><Ticket size={19}/></span> evently<span className="brand-dot">.</span></a>
      <nav><button className={page==="events"?"nav-active":""} onClick={()=>setPage("events")}>Explore events</button>{user && <button className={page==="bookings"?"nav-active":""} onClick={()=>setPage("bookings")}>My bookings</button>}</nav>
      <div className="account">{user ? <><span className="welcome"><UserRound size={15}/> {user.name}</span>{user.role==="admin" && <button className="admin-btn" onClick={()=>setModal("event")}> <Plus size={15}/> Add event</button>}<button className="icon-btn" title="Log out" onClick={logout}><LogOut size={17}/></button></> : <><button className="login-btn" onClick={()=>setModal("login")}>Log in</button><button className="primary-btn small" onClick={()=>setModal("register")}>Get started</button></>}</div>
    </header>

    {page==="events" ? <>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> MAKE ROOM FOR A GOOD TIME</div><h1>Find your next<br/><span>unforgettable</span> moment.</h1><p>From live music to big ideas, discover experiences worth stepping out for.</p>
          <div className="hero-stats"><div><b>Discover</b><small>What’s happening</small></div><div><b>Book</b><small>In a few clicks</small></div><div><b>Experience</b><small>More together</small></div></div>
        </div>
        <div className="hero-art"><div className="orb orb-one"></div><div className="orb orb-two"></div><div className="ticket-illustration"><span>YOUR NEXT<br/>BIG NIGHT</span><div className="ticket-line"></div><strong>ADMIT ONE</strong><small>GOOD TIMES AHEAD</small></div><div className="floating f1">✦ LIVE</div><div className="floating f2">✧ 2026</div></div>
      </section>
      <main className="content">
        <div className="section-heading"><div><div className="eyebrow muted">THE LINEUP</div><h2>Upcoming events</h2><p>Find something you’ll love.</p></div><span className="event-count">{visibleEvents.length} EVENTS</span></div>
        <div className="filters"><div className="searchbox"><Search size={18}/><input placeholder="Search events, venues or codes..." value={query} onChange={e=>setQuery(e.target.value)}/></div><select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option><option value="concert">Concert</option><option value="conference">Conference</option><option value="sports">Sports</option><option value="theatre">Theatre</option><option value="other">Other</option></select></div>
        {message && <div className="notice" role="status">{message}<button onClick={()=>setMessage("")}><X size={15}/></button></div>}
        <div className="event-grid">{visibleEvents.map((event,i)=><article className="event-card" key={event.id}>
          <div className={`event-cover cover-${i%4}`}><span className="category-pill">{event.category}</span><div className="cover-symbol">{["♫","✦","◎","✧"][i%4]}</div><span className="cover-code">{event.event_code}</span></div>
          <div className="event-info"><div className="event-date"><CalendarDays size={14}/>{dateText(event.event_date)}</div><h3>{event.name}</h3><div className="venue"><MapPin size={15}/>{event.venue}</div><div className="card-bottom"><div><strong>{money(event.ticket_price)}</strong><small>{event.seats_available} seats left</small></div><button className="primary-btn" disabled={event.seats_available<1 || new Date(event.event_date)<=new Date()} onClick={()=>{setSelected(event);setTickets(1);setModal("book");}}>Book tickets <span>→</span></button></div></div>
        </article>)}</div>
        {!visibleEvents.length && <div className="empty"><Ticket size={30}/><h3>No events found</h3><p>Try another search or category.</p></div>}
      </main>
    </> : <main className="content bookings-page"><div className="section-heading"><div><div className="eyebrow muted">YOUR PLANS</div><h2>My bookings</h2><p>All your tickets, together in one place.</p></div></div>{message && <div className="notice">{message}<button onClick={()=>setMessage("")}><X size={15}/></button></div>}{bookings.length ? <div className="booking-list">{bookings.map(b=><article className="booking-row" key={b.id}><div className="booking-icon"><Ticket/></div><div className="booking-main"><h3>{b.event_name}</h3><p><CalendarDays size={14}/>{dateText(b.event_date)} <MapPin size={14}/>{b.venue}</p><small>{b.tickets} ticket(s) · Booking #{b.id} · {money(b.total_price)}</small></div><div className="booking-action"><span className={`status ${b.status}`}>{b.status}</span>{b.status==="confirmed" && new Date(b.event_date)>new Date() && <button className="cancel-btn" onClick={()=>cancel(b.id)}>Cancel booking</button>}</div></article>)}</div> : <div className="empty"><Ticket size={30}/><h3>No bookings yet</h3><p>Your booked events will appear here.</p><button className="primary-btn" onClick={()=>setPage("events")}>Explore events →</button></div>}</main>}

    {modal && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal("");}}><div className="modal"><button className="modal-close" onClick={()=>setModal("")}><X/></button>
      {(modal==="login"||modal==="register") && <><div className="modal-icon"><UserRound/></div><h2>{modal==="login"?"Welcome back":"Create your account"}</h2><p>{modal==="login"?"Log in to manage your tickets.":"Join evently and find your next experience."}</p><form onSubmit={submitAuth}>{modal==="register" && <input required placeholder="Full name" value={auth.name} onChange={e=>setAuth({...auth,name:e.target.value})}/>}<input required type="email" placeholder="Email address" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})}/><input required minLength="6" type="password" placeholder="Password (min. 6 characters)" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})}/><button className="primary-btn full">{modal==="login"?"Log in":"Create account"}</button></form><div className="switch-auth">{modal==="login"?"New here?":"Already have an account?"} <button onClick={()=>setModal(modal==="login"?"register":"login")}>{modal==="login"?"Create an account":"Log in"}</button></div></>}
      {modal==="book" && selected && <><div className="modal-icon"><Ticket/></div><h2>Book your tickets</h2><p>{selected.name} · {money(selected.ticket_price)} per ticket</p><label className="field-label">Number of tickets</label><div className="ticket-stepper"><button onClick={()=>setTickets(Math.max(1,tickets-1))}>−</button><strong>{tickets}</strong><button onClick={()=>setTickets(Math.min(Number(selected.seats_available),tickets+1))}>+</button></div><div className="total-line"><span>Total amount</span><strong>{money(Number(selected.ticket_price)*tickets)}</strong></div><button className="primary-btn full" onClick={book}>Confirm booking</button>{!user && <p className="hint">You’ll need to log in before booking.</p>}</>}
      {modal==="event" && <><div className="modal-icon"><Plus/></div><h2>Add a new event</h2><p>Publish an event for people to discover.</p><form onSubmit={createEvent} className="event-form">{[["event_code","Event code"],["name","Event name"],["venue","Venue"]].map(([key,label])=><input key={key} required placeholder={label} value={eventForm[key]} onChange={e=>setEventForm({...eventForm,[key]:e.target.value})}/ >)}<select value={eventForm.category} onChange={e=>setEventForm({...eventForm,category:e.target.value})}><option value="concert">Concert</option><option value="conference">Conference</option><option value="sports">Sports</option><option value="theatre">Theatre</option><option value="other">Other</option></select><input required type="datetime-local" value={eventForm.event_date} onChange={e=>setEventForm({...eventForm,event_date:e.target.value})}/><input required type="number" min="0" step="0.01" placeholder="Ticket price (INR)" value={eventForm.ticket_price} onChange={e=>setEventForm({...eventForm,ticket_price:e.target.value})}/><input required type="number" min="0" placeholder="Available seats" value={eventForm.seats_available} onChange={e=>setEventForm({...eventForm,seats_available:e.target.value})}/><button className="primary-btn full">Create event</button></form></>}
    </div></div>}
    <footer><a className="brand" href="#"><span className="brand-mark"><Ticket size={16}/></span> evently<span className="brand-dot">.</span></a><span>Made for moments that matter.</span><span>© 2026 Evently</span></footer>
  </div>;
}
