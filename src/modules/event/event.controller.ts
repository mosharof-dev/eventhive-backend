import type { Request, Response } from "express";
import { parseIdParam } from "../../utils/parseId";
import { sendResponse } from "../../utils/sendResponse";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response): Promise<void> => {
  const event = await eventService.createEvent(req.user!.id, req.body);
  sendResponse(res, 201, "Event created successfully", event);
};

const getAllEvents = async (req: Request, res: Response): Promise<void> => {
  const search =
    typeof req.query.search === "string" ? req.query.search : undefined;
  const events = await eventService.getAllEvents(search);
  sendResponse(res, 200, "Events retrieved successfully", events);
};

const getEventById = async (req: Request, res: Response): Promise<void> => {
  const eventId = parseIdParam(req.params.id);
  const event = await eventService.getEventById(eventId);
  sendResponse(res, 200, "Event retrieved successfully", event);
};

const updateEvent = async (req: Request, res: Response): Promise<void> => {
  const eventId = parseIdParam(req.params.id);
  const updatedEvent = await eventService.updateEvent(
    eventId,
    req.user!,
    req.body
  );
  sendResponse(res, 200, "Event updated successfully", updatedEvent);
};

const deleteEvent = async (req: Request, res: Response): Promise<void> => {
  const eventId = parseIdParam(req.params.id);
  await eventService.deleteEvent(eventId, req.user!);
  sendResponse(res, 200, "Event deleted successfully", null);
};

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
