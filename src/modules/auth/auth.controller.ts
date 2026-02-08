import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service";
import { LoginDto, RegisterDto, ForgotPasswordDto, ResetPasswordDto } from "./auth.dto";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { AppError } from "../../middleware/error.middleware";
import { logActivity, getRequestInfo } from "../../utils/activity-logger";

export class AuthController {
  private authService = new AuthService();

  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(RegisterDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const result = await this.authService.register(dto);
      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(LoginDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const result = await this.authService.login(dto);
      
      // Only log activity if login is complete (not when 2FA is required)
      if (!(result as any).requiresTwoFactor) {
        const loginResult = result as { user: any; tenant: any; token: string };
        const requestInfo = getRequestInfo(req);
        await logActivity({
          tenantId: loginResult.user.tenant_id,
          userId: loginResult.user.id,
          action: "user.login",
          entityType: "user",
          entityId: loginResult.user.id,
          description: `User "${loginResult.user.name}" logged in successfully`,
          severity: "success",
          ...requestInfo,
        }).catch((error) => {
          // Don't fail login if logging fails
          console.error("Failed to log login activity:", error);
        });
      }
      
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(ForgotPasswordDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const result = await this.authService.forgotPassword(dto);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(ResetPasswordDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const result = await this.authService.resetPassword(dto);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async enableTwoFactor(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new AppError("Authentication required", 401);
      }

      const result = await this.authService.enableTwoFactor(userId);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async verifyTwoFactorSetup(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new AppError("Authentication required", 401);
      }

      const { VerifyTwoFactorDto } = await import("./two-factor.dto");
      const dto = plainToInstance(VerifyTwoFactorDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const result = await this.authService.verifyTwoFactorSetup(userId, dto.code);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async disableTwoFactor(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new AppError("Authentication required", 401);
      }

      const { DisableTwoFactorDto } = await import("./two-factor.dto");
      const dto = plainToInstance(DisableTwoFactorDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const result = await this.authService.disableTwoFactor(userId, dto.password);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async verifyTwoFactorLogin(req: Request, res: Response, next: NextFunction) {
    try {
      const { VerifyTwoFactorDto } = await import("./two-factor.dto");
      const dto = plainToInstance(VerifyTwoFactorDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      // Get user ID from temp token
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new AppError("Authentication required", 401);
      }

      const tempToken = authHeader.substring(7);
      const { verifyToken } = await import("../../utils/jwt.util");
      const decoded = verifyToken(tempToken);

      const result = await this.authService.verifyTwoFactorLogin(decoded.userId, dto.code);

      // Log login activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: result.user.tenant_id,
        userId: result.user.id,
        action: "user.login",
        entityType: "user",
        entityId: result.user.id,
        description: `User "${result.user.name}" logged in successfully with 2FA`,
        severity: "success",
        ...requestInfo,
      }).catch((error) => {
        console.error("Failed to log login activity:", error);
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
