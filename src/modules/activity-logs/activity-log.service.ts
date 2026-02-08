import { AppDataSource } from "../../config/data-source";
import { ActivityLog } from "../../entities/ActivityLog.entity";
import { In } from "typeorm";

export class ActivityLogService {
  private activityLogRepository = AppDataSource.getRepository(ActivityLog);

  async createLog(data: {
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
  }) {
    const log = this.activityLogRepository.create({
      tenant_id: data.tenantId,
      user_id: data.userId,
      action: data.action,
      entity_type: data.entityType,
      entity_id: data.entityId,
      description: data.description,
      metadata: data.metadata,
      severity: data.severity || "info",
      ip_address: data.ipAddress,
      user_agent: data.userAgent,
    });

    return this.activityLogRepository.save(log);
  }

  async getLogs(
    tenantId: string,
    filters?: {
      userId?: string;
      action?: string;
      entityType?: string;
      entityId?: string;
      severity?: string;
      startDate?: Date;
      endDate?: Date;
      search?: string;
    },
    pagination?: {
      page?: number;
      limit?: number;
    }
  ) {
    const query = this.activityLogRepository
      .createQueryBuilder("log")
      .leftJoinAndSelect("log.user", "user")
      .where("log.tenant_id = :tenantId", { tenantId })
      .orderBy("log.created_at", "DESC");

    if (filters?.userId) {
      query.andWhere("log.user_id = :userId", { userId: filters.userId });
    }

    if (filters?.action) {
      query.andWhere("log.action = :action", { action: filters.action });
    }

    if (filters?.entityType) {
      query.andWhere("log.entity_type = :entityType", {
        entityType: filters.entityType,
      });
    }

    if (filters?.entityId) {
      query.andWhere("log.entity_id = :entityId", {
        entityId: filters.entityId,
      });
    }

    if (filters?.severity) {
      query.andWhere("log.severity = :severity", { severity: filters.severity });
    }

    if (filters?.startDate) {
      query.andWhere("log.created_at >= :startDate", {
        startDate: filters.startDate,
      });
    }

    if (filters?.endDate) {
      query.andWhere("log.created_at <= :endDate", {
        endDate: filters.endDate,
      });
    }

    if (filters?.search) {
      query.andWhere(
        "(log.description ILIKE :search OR log.action ILIKE :search OR user.name ILIKE :search)",
        { search: `%${filters.search}%` }
      );
    }

    const page = pagination?.page || 1;
    const limit = pagination?.limit || 50;
    const skip = (page - 1) * limit;

    const [logs, total] = await query.skip(skip).take(limit).getManyAndCount();

    return {
      logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getLogById(id: string, tenantId: string) {
    const log = await this.activityLogRepository.findOne({
      where: { id, tenant_id: tenantId },
      relations: ["user"],
    });

    if (!log) {
      throw new Error("Activity log not found");
    }

    return log;
  }
}
