import { Router } from "express";
import { TenantController } from "./tenant.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
const tenantController = new TenantController();

// All routes require authentication
router.use(authenticate);

// Get current tenant information (uses tenantId from auth middleware)
router.get("/me", (req, res, next) => tenantController.getTenant(req, res, next));

// Update current tenant (name, logo URL)
router.put("/me", (req, res, next) => tenantController.updateTenant(req, res, next));

// Get current tenant settings
router.get("/me/settings", (req, res, next) =>
  tenantController.getTenantSettings(req, res, next)
);

// Update current tenant settings
router.put("/me/settings", (req, res, next) =>
  tenantController.updateTenantSettings(req, res, next)
);

// Upload logo (base64) - for current tenant
router.put(
  "/me/logo",
  (req, res, next) => tenantController.uploadLogo(req, res, next)
);

// Admin routes (by ID) - can be added later with proper authorization
router.get("/:id", (req, res, next) => tenantController.getTenant(req, res, next));
router.put("/:id", (req, res, next) => tenantController.updateTenant(req, res, next));
router.get("/:id/settings", (req, res, next) =>
  tenantController.getTenantSettings(req, res, next)
);
router.put("/:id/settings", (req, res, next) =>
  tenantController.updateTenantSettings(req, res, next)
);
router.put(
  "/:id/logo",
  (req, res, next) => tenantController.uploadLogo(req, res, next)
);

export default router;
