import { Response, NextFunction } from "express";
import { ReportsService } from "./reports.service";
import { AuthRequest } from "../../middleware/auth.middleware";

export class ReportsController {
  private reportsService = new ReportsService();

  async getDashboardStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const startDate = req.query.startDate
        ? new Date(req.query.startDate as string)
        : undefined;
      const endDate = req.query.endDate
        ? new Date(req.query.endDate as string)
        : undefined;

      const stats = await this.reportsService.getDashboardStats(
        req.tenantId!,
        startDate,
        endDate
      );
      res.status(200).json({ success: true, data: stats });
    } catch (error) {
      next(error);
    }
  }

  async getSalesReport(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const startDate = req.query.startDate
        ? new Date(req.query.startDate as string)
        : undefined;
      const endDate = req.query.endDate
        ? new Date(req.query.endDate as string)
        : undefined;

      const sales = await this.reportsService.getSalesReport(
        req.tenantId!,
        startDate,
        endDate
      );
      res.status(200).json({ success: true, data: sales });
    } catch (error) {
      next(error);
    }
  }

  async getTopProducts(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const limit = req.query.limit
        ? parseInt(req.query.limit as string)
        : 10;

      const products = await this.reportsService.getTopProducts(
        req.tenantId!,
        limit
      );
      res.status(200).json({ success: true, data: products });
    } catch (error) {
      next(error);
    }
  }
}
