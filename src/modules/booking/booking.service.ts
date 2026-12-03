import { pool } from "../../db";
import { AppError } from "../../utils/AppError";
import type { CreateBookingInput } from "./booking.validation";

interface BookingRow {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
  updated_at: Date;
}

interface EventBookingCheckRow {
  id: number;
  organizer_id: number;
  date: Date;
  available_seats: number;
  price: string;
}

interface UserBookingJoinRow {
  id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
  event_id: number;
  event_title: string;
  event_date: Date;
  event_location: string;
}

interface CancelBookingJoinRow extends BookingRow {
  event_date: Date;
}

// 1. Book tickets for an event (uses DB transaction to keep seats & bookings consistent)
const createBooking = async (userId: number, payload: CreateBookingInput) => {
  const { event_id, tickets_booked } = payload;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Step 1: Lock & fetch the event row so concurrent bookings cannot oversell
    const eventResult = await client.query<EventBookingCheckRow>(
      `SELECT id, organizer_id, date, available_seats, price
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [event_id]
    );

    const event = eventResult.rows[0];
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    // Step 2: Organizers cannot book tickets for their own events
    if (event.organizer_id === userId) {
      throw new AppError(
        403,
        "Forbidden: Organizers cannot book tickets for their own events"
      );
    }

    // Step 3: Reject booking if event date has already passed
    if (new Date(event.date) <= new Date()) {
      throw new AppError(
        400,
        "Cannot book tickets for an event that has already passed"
      );
    }

    // Step 4: Check seat availability
    if (event.available_seats < tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    // Step 5: Calculate total_price = event.price * tickets_booked
    const totalPrice = (Number(event.price) * tickets_booked).toFixed(2);

    // Step 6: Decrement available_seats and refresh updated_at
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1, updated_at = NOW()
       WHERE id = $2`,
      [tickets_booked, event_id]
    );

    // Step 7: Create confirmed booking record
    const bookingResult = await client.query<BookingRow>(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [event_id, userId, tickets_booked, totalPrice]
    );

    await client.query("COMMIT");
    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// 2. Get logged-in user's booking history (newest first, with nested event details)
const getUserBookings = async (userId: number) => {
  const result = await pool.query<UserBookingJoinRow>(
    `SELECT
      b.id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      e.id AS event_id,
      e.title AS event_title,
      e.date AS event_date,
      e.location AS event_location
    FROM bookings b
    JOIN events e ON e.id = b.event_id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC`,
    [userId]
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

// 3. Cancel own booking & restore event seats (uses DB transaction)
const cancelBooking = async (bookingId: number, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Step 1: Lock & fetch booking along with its event date
    const bookingResult = await client.query<CancelBookingJoinRow>(
      `SELECT b.*, e.date AS event_date
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.id = $1
       FOR UPDATE OF b`,
      [bookingId]
    );

    const booking = bookingResult.rows[0];
    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    // Step 2: Check ownership (403)
    if (booking.attendee_id !== userId) {
      throw new AppError(
        403,
        "Forbidden: You can only cancel your own bookings"
      );
    }

    // Step 3: Reject if already cancelled (409)
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    // Step 4: Reject if event has already started/passed (400)
    if (new Date(booking.event_date) <= new Date()) {
      throw new AppError(
        400,
        "Cannot cancel booking after the event has started"
      );
    }

    // Step 5: Mark booking as cancelled & refresh updated_at
    const updatedBookingResult = await client.query<BookingRow>(
      `UPDATE bookings
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    // Step 6: Restore tickets_booked back to event available_seats & refresh updated_at
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1, updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");
    return updatedBookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
