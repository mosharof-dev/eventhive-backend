import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { eventController } from "./event.controller";
import { createEventSchema, updateEventSchema } from "./event.validation";

const router = Router();

// Public routes
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);

// Protected organizer routes
router.post(
  "/",
  authenticate,
  authorize("organizer"),
  validateBody(createEventSchema),
  eventController.createEvent
);

// For :id routes, service checks 404 first, then 403 ownership/role
router.patch(
  "/:id",
  authenticate,
  validateBody(updateEventSchema),
  eventController.updateEvent
);

router.delete("/:id", authenticate, eventController.deleteEvent);

export const eventRoutes = router;
