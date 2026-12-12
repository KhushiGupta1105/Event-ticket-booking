import { pool } from "../config/db.js";

export async function bookEvent(req, res) {
  const tickets = Number(req.body.tickets);
  if (!Number.isInteger(tickets) || tickets < 1) return res.status(400).json({ message: "Tickets must be a whole number of at least 1" });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [events] = await conn.execute("SELECT * FROM events WHERE id=? FOR UPDATE", [req.params.id]);
    if (!events.length) { await conn.rollback(); return res.status(404).json({ message: "Event not found" }); }
    const event = events[0];
    if (new Date(event.event_date) <= new Date()) { await conn.rollback(); return res.status(400).json({ message: "Past events cannot be booked" }); }
    if (tickets > event.seats_available) { await conn.rollback(); return res.status(400).json({ message: "Not enough seats available" }); }

    await conn.execute("UPDATE events SET seats_available=seats_available-? WHERE id=?", [tickets, event.id]);
    const total = Number(event.ticket_price) * tickets;
    const [booking] = await conn.execute(
      "INSERT INTO bookings (user_id,event_id,tickets,total_price,status) VALUES (?,?,?,?, 'confirmed')",
      [req.user.id, event.id, tickets, total]
    );
    await conn.commit();
    res.status(201).json({ id: booking.insertId, tickets, total_price: total, status: "confirmed" });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally { conn.release(); }
}

export async function myBookings(req, res) {
  const [rows] = await pool.execute(
    `SELECT b.*, e.name AS event_name, e.venue, e.event_date
     FROM bookings b JOIN events e ON e.id=b.event_id
     WHERE b.user_id=? ORDER BY b.booked_at DESC`, [req.user.id]
  );
  res.json(rows);
}

export async function cancelBooking(req, res) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute(
      "SELECT b.*, e.event_date FROM bookings b JOIN events e ON e.id=b.event_id WHERE b.id=? FOR UPDATE",
      [req.params.id]
    );
    if (!rows.length) { await conn.rollback(); return res.status(404).json({ message: "Booking not found" }); }
    const booking = rows[0];
    if (booking.user_id !== req.user.id) { await conn.rollback(); return res.status(403).json({ message: "You cannot cancel another user's booking" }); }
    if (booking.status === "cancelled") { await conn.rollback(); return res.status(400).json({ message: "Booking is already cancelled" }); }
    if (new Date(booking.event_date) <= new Date()) { await conn.rollback(); return res.status(400).json({ message: "Bookings cannot be cancelled after the event starts" }); }
    await conn.execute("UPDATE bookings SET status='cancelled' WHERE id=?", [booking.id]);
    await conn.execute("UPDATE events SET seats_available=seats_available+? WHERE id=?", [booking.tickets, booking.event_id]);
    await conn.commit();
    res.json({ message: "Booking cancelled and seats restored" });
  } catch (e) { await conn.rollback(); throw e; }
  finally { conn.release(); }
}
