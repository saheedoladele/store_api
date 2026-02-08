import { Router } from "express";
import { ReportsController } from "./reports.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
const reportsController = new ReportsController();

router.get("/dashboard/stats", authenticate, (req, res, next) =>
  reportsController.getDashboardStats(req, res, next)
);
router.get("/sales", authenticate, (req, res, next) =>
  reportsController.getSalesReport(req, res, next)
);
router.get("/top-products", authenticate, (req, res, next) =>
  reportsController.getTopProducts(req, res, next)
);

export default router;
