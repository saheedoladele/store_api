import { Response, NextFunction } from "express";
import { ActivityLogService } from "./activity-log.service";
import { AuthRequest } from "../../middleware/auth.middleware";

export class ActivityLogController {
  private activityLogService = new ActivityLogService();

  async getLogs(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const {
        userId,
        action,
        entityType,
        entityId,
        severity,
        startDate,
        endDate,
        search,
        page,
        limit,
      } = req.query;

      const filters: any = {};
      if (userId) filters.userId = userId as string;
      if (action) filters.action = action as string;
      if (entityType) filters.entityType = entityType as string;
      if (entityId) filters.entityId = entityId as string;
      if (severity) filters.severity = severity as string;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);
      if (search) filters.search = search as string;

      const pagination: any = {};
      if (page) pagination.page = parseInt(page as string);
      if (limit) pagination.limit = parseInt(limit as string);

      const result = await this.activityLogService.getLogs(
        req.tenantId!,
        filters,
        pagination
      );

      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getLogById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const log = await this.activityLogService.getLogById(
        req.params.id,
        req.tenantId!
      );
      res.status(200).json({ success: true, data: log });
    } catch (error) {
      next(error);
    }
  }
}
