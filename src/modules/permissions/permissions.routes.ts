import { Router } from "express";
import { PermissionsController } from "./permissions.controller";
import { authenticate, authorize } from "../../middleware/auth.middleware";

const router = Router();
const permissionsController = new PermissionsController();

// Staff permissions
router.put(
  "/staff/:id/permissions",
  authenticate,
  authorize("owner", "admin"),
  (req, res, next) => permissionsController.updateStaffPermissions(req, res, next)
);
router.get(
  "/staff/:id/permissions",
  authenticate,
  authorize("owner", "admin"),
  (req, res, next) => permissionsController.getStaffPermissions(req, res, next)
);

// User permissions (only owner)
router.put(
  "/users/:id/permissions",
  authenticate,
  authorize("owner"),
  (req, res, next) => permissionsController.updateUserPermissions(req, res, next)
);
router.get(
  "/users/:id/permissions",
  authenticate,
  authorize("owner"),
  (req, res, next) => permissionsController.getUserPermissions(req, res, next)
);

export default router;
