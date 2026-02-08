import { Response, NextFunction } from "express";
import { StaffService } from "./staff.service";
import { CreateStaffDto, UpdateStaffDto } from "./staff.dto";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { AppError } from "../../middleware/error.middleware";
import { AuthRequest } from "../../middleware/auth.middleware";
import { logActivity, getRequestInfo } from "../../utils/activity-logger";
import { AppDataSource } from "../../config/data-source";
import { User } from "../../entities/User.entity";
import { hashPassword } from "../../utils/password.util";

export class StaffController {
  private staffService = new StaffService();
  private userRepository = AppDataSource.getRepository(User);

  async createStaff(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(CreateStaffDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const staff = await this.staffService.createStaff(dto, req.tenantId!);
      
      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "staff.created",
        entityType: "staff",
        entityId: staff.id,
        description: `Staff member "${staff.name}" was created${dto.create_user_account ? " with login account" : ""}`,
        severity: "success",
        ...requestInfo,
      });
      
      res.status(201).json({ success: true, data: staff });
    } catch (error) {
      next(error);
    }
  }

  async getStaff(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const staff = await this.staffService.getStaff(req.tenantId!);
      res.status(200).json({ success: true, data: staff });
    } catch (error) {
      next(error);
    }
  }

  async getStaffById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const staff = await this.staffService.getStaffById(
        req.params.id,
        req.tenantId!
      );
      res.status(200).json({ success: true, data: staff });
    } catch (error) {
      next(error);
    }
  }

  async updateStaff(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(UpdateStaffDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const staff = await this.staffService.updateStaff(
        req.params.id,
        dto,
        req.tenantId!
      );
      
      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "staff.updated",
        entityType: "staff",
        entityId: staff.id,
        description: `Staff member "${staff.name}" was updated`,
        metadata: { changes: Object.keys(dto) },
        severity: "info",
        ...requestInfo,
      });
      
      res.status(200).json({ success: true, data: staff });
    } catch (error) {
      next(error);
    }
  }

  async deleteStaff(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await this.staffService.deleteStaff(
        req.params.id,
        req.tenantId!
      );
      
      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "staff.deleted",
        entityType: "staff",
        entityId: req.params.id,
        description: `Staff member with ID ${req.params.id} was deleted`,
        severity: "warning",
        ...requestInfo,
      });
      
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async createUserAccount(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { staffId } = req.params;
      const { password } = req.body;

      if (!password) {
        throw new AppError("Password is required", 400);
      }

      const staff = await this.staffService.getStaffById(staffId, req.tenantId!);

      // Check if user account already exists
      const existingUser = await this.userRepository.findOne({
        where: { email: staff.email },
      });

      if (existingUser) {
        throw new AppError("User account already exists for this staff member", 400);
      }

      // Create user account
      const hashedPassword = await hashPassword(password);
      const user = this.userRepository.create({
        email: staff.email,
        password: hashedPassword,
        name: staff.name,
        role: "staff",
        tenant_id: req.tenantId!,
        staff_id: staff.id,
        permissions: staff.permissions || [],
      });

      await this.userRepository.save(user);

      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "staff.user_account_created",
        entityType: "staff",
        entityId: staff.id,
        description: `User account created for staff member "${staff.name}"`,
        severity: "success",
        ...requestInfo,
      });

      res.status(201).json({ success: true, message: "User account created successfully" });
    } catch (error) {
      next(error);
    }
  }
}
