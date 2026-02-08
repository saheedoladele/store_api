import { Router, Request, Response } from "express";
import authRoutes from "../modules/auth/auth.routes";
import inventoryRoutes from "../modules/inventory/inventory.routes";
import posRoutes from "../modules/pos/pos.routes";
import customerRoutes from "../modules/customers/customer.routes";
import staffRoutes from "../modules/staff/staff.routes";
import reportsRoutes from "../modules/reports/reports.routes";
import tenantRoutes from "../modules/tenant/tenant.routes";
import activityLogRoutes from "../modules/activity-logs/activity-log.routes";
import returnRoutes from "../modules/returns/return.routes";
import permissionsRoutes from "../modules/permissions/permissions.routes";
import { AppDataSource } from "../config/data-source";

const router = Router();

// Health check endpoint
router.get("/health", async (req: Request, res: Response) => {
  try {
    const healthStatus = {
      status: "ok",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || "development",
      version: process.env.npm_package_version || "1.0.0",
      services: {
        database: "unknown",
      },
    };

    // Check database connection
    try {
      if (AppDataSource.isInitialized) {
        await AppDataSource.query("SELECT 1");
        healthStatus.services.database = "connected";
      } else {
        healthStatus.services.database = "not_initialized";
      }
    } catch (error) {
      healthStatus.services.database = "disconnected";
      healthStatus.status = "degraded";
    }

    const statusCode = healthStatus.status === "ok" ? 200 : 503;
    res.status(statusCode).json(healthStatus);
  } catch (error) {
    res.status(503).json({
      status: "error",
      timestamp: new Date().toISOString(),
      message: "Health check failed",
    });
  }
});

router.use("/auth", authRoutes);
router.use("/", inventoryRoutes);
router.use("/", posRoutes);
router.use("/", customerRoutes);
router.use("/", staffRoutes);
router.use("/", reportsRoutes);
router.use("/", activityLogRoutes);
router.use("/", returnRoutes);
router.use("/", permissionsRoutes);
router.use("/tenants", tenantRoutes);

export default router;
