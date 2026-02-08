import { Response, NextFunction } from "express";
import { TenantService } from "./tenant.service";
import { UpdateTenantDto, UpdateTenantSettingsDto } from "./tenant.dto";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { AppError } from "../../middleware/error.middleware";
import { AuthRequest } from "../../middleware/auth.middleware";

export class TenantController {
  private tenantService = new TenantService();

  async getTenant(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Use tenantId from auth or from params
      const tenantId = req.params.id || req.tenantId;
      if (!tenantId) {
        throw new AppError("Tenant ID is required", 400);
      }

      // Verify user has access to this tenant
      if (req.params.id && req.tenantId !== req.params.id && req.user?.role !== "owner") {
        throw new AppError("Unauthorized access to tenant", 403);
      }

      const tenant = await this.tenantService.getTenantById(tenantId);
      res.status(200).json({ success: true, data: tenant });
    } catch (error) {
      next(error);
    }
  }

  async updateTenant(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(UpdateTenantDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      // Use tenantId from auth or from params
      const tenantId = req.params.id || req.tenantId;
      if (!tenantId) {
        throw new AppError("Tenant ID is required", 400);
      }

      // Verify user has access to this tenant
      if (req.params.id && req.tenantId !== req.params.id && req.user?.role !== "owner") {
        throw new AppError("Unauthorized access to tenant", 403);
      }

      const tenant = await this.tenantService.updateTenant(tenantId, dto);
      res.status(200).json({ success: true, data: tenant });
    } catch (error) {
      next(error);
    }
  }

  async getTenantSettings(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Use tenantId from auth or from params
      const tenantId = req.params.id || req.tenantId;
      if (!tenantId) {
        throw new AppError("Tenant ID is required", 400);
      }

      // Verify user has access to this tenant
      if (req.params.id && req.tenantId !== req.params.id && req.user?.role !== "owner") {
        throw new AppError("Unauthorized access to tenant", 403);
      }

      const tenant = await this.tenantService.getTenantById(tenantId);
      res.status(200).json({ success: true, data: tenant.settings });
    } catch (error) {
      next(error);
    }
  }

  async updateTenantSettings(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(UpdateTenantSettingsDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      // Use tenantId from auth or from params
      const tenantId = req.params.id || req.tenantId;
      if (!tenantId) {
        throw new AppError("Tenant ID is required", 400);
      }

      // Verify user has access to this tenant
      if (req.params.id && req.tenantId !== req.params.id && req.user?.role !== "owner") {
        throw new AppError("Unauthorized access to tenant", 403);
      }

      const tenant = await this.tenantService.updateTenantSettings(tenantId, dto);
      res.status(200).json({ success: true, data: tenant.settings });
    } catch (error) {
      next(error);
    }
  }

  async uploadLogo(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { logo } = req.body;

      if (!logo) {
        throw new AppError("Logo data is required", 400);
      }

      // Validate base64 format
      if (typeof logo !== 'string' || !logo.startsWith('data:image/')) {
        throw new AppError("Invalid logo format. Expected base64 image data.", 400);
      }

      // Validate base64 size (max 5MB)
      const base64Data = logo.split(',')[1] || logo;
      const sizeInBytes = (base64Data.length * 3) / 4;
      if (sizeInBytes > 5 * 1024 * 1024) {
        throw new AppError("Logo size exceeds 5MB limit", 400);
      }

      // Use tenantId from auth or from params
      const tenantId = req.params.id || req.tenantId;
      if (!tenantId) {
        throw new AppError("Tenant ID is required", 400);
      }

      // Verify user has access to this tenant
      if (req.params.id && req.tenantId !== req.params.id && req.user?.role !== "owner") {
        throw new AppError("Unauthorized access to tenant", 403);
      }

      // Store base64 directly in database
      const tenant = await this.tenantService.uploadLogo(tenantId, logo);
      res.status(200).json({ success: true, data: { logo: tenant.logo } });
    } catch (error) {
      next(error);
    }
  }
}
