import { Router } from "express";
import { StaffController } from "./staff.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
const staffController = new StaffController();

router.post("/staff", authenticate, (req, res, next) =>
  staffController.createStaff(req, res, next)
);
router.get("/staff", authenticate, (req, res, next) =>
  staffController.getStaff(req, res, next)
);
router.get("/staff/:id", authenticate, (req, res, next) =>
  staffController.getStaffById(req, res, next)
);
router.put("/staff/:id", authenticate, (req, res, next) =>
  staffController.updateStaff(req, res, next)
);
router.delete("/staff/:id", authenticate, (req, res, next) =>
  staffController.deleteStaff(req, res, next)
);
router.post("/staff/:staffId/create-account", authenticate, (req, res, next) =>
  staffController.createUserAccount(req, res, next)
);

export default router;
