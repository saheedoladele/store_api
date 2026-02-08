import { Response, NextFunction } from "express";
import { PermissionsService } from "./permissions.service";
import { UpdatePermissionsDto } from "./permissions.dto";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { AppError } from "../../middleware/error.middleware";
import { AuthRequest } from "../../middleware/auth.middleware";
import { logActivity, getRequestInfo } from "../../utils/activity-logger";

export class PermissionsController {
  private permissionsService = new PermissionsService();

  async updateStaffPermissions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Only admin and owner can manage permissions
      if (req.user!.role !== "owner" && req.user!.role !== "admin") {
        throw new AppError("Insufficient permissions to manage staff permissions", 403);
      }

      const dto = plainToInstance(UpdatePermissionsDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const staff = await this.permissionsService.updateStaffPermissions(
        req.params.id,
        dto,
        req.tenantId!
      );

      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "staff.permissions_updated",
        entityType: "staff",
        entityId: staff.id,
        description: `Permissions updated for staff member "${staff.name}"`,
        metadata: { permissions: dto.permissions },
        severity: "info",
        ...requestInfo,
      });

      res.status(200).json({ success: true, data: staff });
    } catch (error) {
      next(error);
    }
  }

  async updateUserPermissions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Only owner can manage user permissions
      if (req.user!.role !== "owner") {
        throw new AppError("Insufficient permissions to manage user permissions", 403);
      }

      const dto = plainToInstance(UpdatePermissionsDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const user = await this.permissionsService.updateUserPermissions(
        req.params.id,
        dto,
        req.tenantId!
      );

      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "user.permissions_updated",
        entityType: "user",
        entityId: user.id,
        description: `Permissions updated for user "${user.name}"`,
        metadata: { permissions: dto.permissions },
        severity: "info",
        ...requestInfo,
      });

      res.status(200).json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  async getStaffPermissions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const permissions = await this.permissionsService.getStaffPermissions(
        req.params.id,
        req.tenantId!
      );
      res.status(200).json({ success: true, data: permissions });
    } catch (error) {
      next(error);
    }
  }

  async getUserPermissions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const permissions = await this.permissionsService.getUserPermissions(
        req.params.id,
        req.tenantId!
      );
      res.status(200).json({ success: true, data: permissions });
    } catch (error) {
      next(error);
    }
  }
}
