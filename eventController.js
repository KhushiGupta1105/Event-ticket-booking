import { pool } from "../config/db.js";

const fields = ["event_code", "name", "venue", "category", "event_date", "ticket_price", "seats_available"];
function validate(body) {
  if (fields.some((f) => body[f] === undefined || body[f] === null || body[f] === ""))
    return "All event fields are required";
  if (!Number.isFinite(Number(body.ticket_price)) || Number(body.ticket_price) < 0) return "Ticket price must be zero or greater";
  if (!Number.isInteger(Number(body.seats_available)) || Number(body.seats_available) < 0) return "Seats must be a whole number of zero or greater";
  if (Number.isNaN(new Date(body.event_date).getTime())) return "A valid event date is required";
  return null;
}

export async function listEvents(req, res) {
  const [rows] = await pool.execute("SELECT * FROM events WHERE event_date > NOW() ORDER BY event_date ASC");
  res.json(rows);
}
export async function searchEvents(req, res) {
  const { name, venue, category, from, to, minPrice, maxPrice } = req.query;
  let sql = "SELECT * FROM events WHERE event_date > NOW()";
  const values = [];
  for (const [key, value] of [["name", name], ["venue", venue], ["category", category]]) {
    if (value) { sql += ` AND ${key} LIKE ?`; values.push(`%${value}%`); }
  }
  if (from) { sql += " AND event_date >= ?"; values.push(from); }
  if (to) { sql += " AND event_date <= ?"; values.push(to); }
  if (minPrice !== undefined) { sql += " AND ticket_price >= ?"; values.push(Number(minPrice)); }
  if (maxPrice !== undefined) { sql += " AND ticket_price <= ?"; values.push(Number(maxPrice)); }
  sql += " ORDER BY event_date ASC";
  const [rows] = await pool.execute(sql, values);
  res.json(rows);
}
export async function createEvent(req, res) {
  const error = validate(req.body);
  if (error) return res.status(400).json({ message: error });
  try {
    const b = req.body;
    const [r] = await pool.execute(
      "INSERT INTO events (event_code,name,venue,category,event_date,ticket_price,seats_available) VALUES (?,?,?,?,?,?,?)",
      [b.event_code, b.name, b.venue, b.category, b.event_date, b.ticket_price, b.seats_available]
    );
    res.status(201).json({ id: r.insertId, message: "Event created" });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Event code already exists" });
    throw e;
  }
}
export async function updateEvent(req, res) {
  const error = validate(req.body);
  if (error) return res.status(400).json({ message: error });
  const b = req.body;
  try {
    const [r] = await pool.execute(
      "UPDATE events SET event_code=?,name=?,venue=?,category=?,event_date=?,ticket_price=?,seats_available=? WHERE id=?",
      [b.event_code,b.name,b.venue,b.category,b.event_date,b.ticket_price,b.seats_available,req.params.id]
    );
    if (!r.affectedRows) return res.status(404).json({ message: "Event not found" });
    res.json({ message: "Event updated" });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Event code already exists" });
    throw e;
  }
}
export async function deleteEvent(req, res) {
  const [r] = await pool.execute("DELETE FROM events WHERE id=?", [req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: "Event not found" });
  res.json({ message: "Event deleted" });
}
export async function addSeats(req, res) {
  const seats = Number(req.body.seats);
  if (!Number.isInteger(seats) || seats < 1) return res.status(400).json({ message: "Seats must be a whole number of at least 1" });
  const [r] = await pool.execute("UPDATE events SET seats_available=seats_available+? WHERE id=?", [seats, req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: "Event not found" });
  res.json({ message: "Seats added" });
}
