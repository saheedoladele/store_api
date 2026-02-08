import { Response, NextFunction } from "express";
import { ReturnService } from "./return.service";
import { CreateReturnDto, UpdateReturnStatusDto } from "./return.dto";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { AppError } from "../../middleware/error.middleware";
import { AuthRequest } from "../../middleware/auth.middleware";
import { logActivity, getRequestInfo } from "../../utils/activity-logger";

export class ReturnController {
  private returnService = new ReturnService();

  async createReturn(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(CreateReturnDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const returnEntity = await this.returnService.createReturn(
        dto,
        req.tenantId!,
        req.user!.id
      );

      if (!returnEntity) {
        throw new AppError("Failed to create return", 500);
      }

      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "return.created",
        entityType: "return",
        entityId: returnEntity.id,
        description: `${returnEntity.type.replace('_', ' ')} created for sale ${returnEntity.sale_id}`,
        metadata: {
          return_type: returnEntity.type,
          refund_amount: returnEntity.refund_amount,
          sale_id: returnEntity.sale_id,
        },
        severity: "info",
        ...requestInfo,
      });

      res.status(201).json({ success: true, data: returnEntity });
    } catch (error) {
      next(error);
    }
  }

  async getReturns(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const startDate = req.query.startDate
        ? new Date(req.query.startDate as string)
        : undefined;
      const endDate = req.query.endDate
        ? new Date(req.query.endDate as string)
        : undefined;

      const returns = await this.returnService.getReturns(
        req.tenantId!,
        startDate,
        endDate
      );
      res.status(200).json({ success: true, data: returns });
    } catch (error) {
      next(error);
    }
  }

  async getReturnById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const returnEntity = await this.returnService.getReturnById(
        req.params.id,
        req.tenantId!
      );
      res.status(200).json({ success: true, data: returnEntity });
    } catch (error) {
      next(error);
    }
  }

  async approveReturn(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const returnEntity = await this.returnService.approveReturn(
        req.params.id,
        req.tenantId!,
        req.user!.id
      );

      if (!returnEntity) {
        throw new AppError("Return not found", 404);
      }

      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "return.approved",
        entityType: "return",
        entityId: returnEntity.id,
        description: `Return approved and processed. Refund: $${Number(returnEntity.refund_amount).toFixed(2)}`,
        metadata: {
          return_type: returnEntity.type,
          refund_amount: returnEntity.refund_amount,
          sale_id: returnEntity.sale_id,
        },
        severity: "success",
        ...requestInfo,
      });

      res.status(200).json({ success: true, data: returnEntity });
    } catch (error) {
      next(error);
    }
  }

  async updateReturnStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(UpdateReturnStatusDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const returnEntity = await this.returnService.updateReturnStatus(
        req.params.id,
        dto,
        req.tenantId!,
        req.user!.id
      );

      if (!returnEntity) {
        throw new AppError("Return not found", 404);
      }

      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: `return.${dto.status}`,
        entityType: "return",
        entityId: returnEntity.id,
        description: `Return status updated to ${dto.status}`,
        metadata: {
          return_type: returnEntity.type,
          status: dto.status,
        },
        severity: dto.status === "rejected" ? "warning" : "info",
        ...requestInfo,
      });

      res.status(200).json({ success: true, data: returnEntity });
    } catch (error) {
      next(error);
    }
  }
}
