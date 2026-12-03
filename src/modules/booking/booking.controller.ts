import type { Request, Response } from "express";
import { parseIdParam } from "../../utils/parseId";
import { sendResponse } from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

const createBooking = async (req: Request, res: Response): Promise<void> => {
  const booking = await bookingService.createBooking(req.user!.id, req.body);
  sendResponse(res, 201, "Tickets booked successfully", booking);
};

const getUserBookings = async (req: Request, res: Response): Promise<void> => {
  const bookings = await bookingService.getUserBookings(req.user!.id);
  sendResponse(res, 200, "Bookings retrieved successfully", bookings);
};

const cancelBooking = async (req: Request, res: Response): Promise<void> => {
  const bookingId = parseIdParam(req.params.id);
  const cancelledBooking = await bookingService.cancelBooking(
    bookingId,
    req.user!.id
  );
  sendResponse(res, 200, "Booking cancelled successfully", cancelledBooking);
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
