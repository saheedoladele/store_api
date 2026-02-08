import { ActivityLogService } from "../modules/activity-logs/activity-log.service";

const activityLogService = new ActivityLogService();

export interface LogActivityParams {
  tenantId: string;
  userId: string;
  action: string;
  entityType: string;
  entityId?: string;
  description?: string;
  metadata?: Record<string, any>;
  severity?: "info" | "warning" | "error" | "success";
  ipAddress?: string;
  userAgent?: string;
}

export async function logActivity(params: LogActivityParams) {
  try {
    await activityLogService.createLog(params);
  } catch (error) {
    // Don't throw errors - logging should not break the main flow
    console.error("Failed to log activity:", error);
  }
}

// Helper function to extract IP and User-Agent from Express request
export function getRequestInfo(req: any): { ipAddress?: string; userAgent?: string } {
  return {
    ipAddress: req.ip || req.connection?.remoteAddress || req.headers["x-forwarded-for"]?.split(",")[0] || undefined,
    userAgent: req.headers["user-agent"],
  };
}
