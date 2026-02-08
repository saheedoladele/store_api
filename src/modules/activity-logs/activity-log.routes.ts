import { Router } from "express";
import { ActivityLogController } from "./activity-log.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
const activityLogController = new ActivityLogController();

router.get("/activity-logs", authenticate, (req, res, next) =>
  activityLogController.getLogs(req, res, next)
);

router.get("/activity-logs/:id", authenticate, (req, res, next) =>
  activityLogController.getLogById(req, res, next)
);

export default router;
