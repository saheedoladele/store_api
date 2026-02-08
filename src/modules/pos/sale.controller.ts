import { Response, NextFunction } from "express";
import { SaleService } from "./sale.service";
import { CreateSaleDto } from "./sale.dto";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { AppError } from "../../middleware/error.middleware";
import { AuthRequest } from "../../middleware/auth.middleware";
import { logActivity, getRequestInfo } from "../../utils/activity-logger";

export class SaleController {
  private saleService = new SaleService();

  async createSale(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(CreateSaleDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const sale = await this.saleService.createSale(
        dto,
        req.tenantId!,
        req.user!.id
      );
      
      if (!sale) {
        throw new AppError("Failed to create sale", 500);
      }
      
      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "sale.completed",
        entityType: "sale",
        entityId: sale.id,
        description: `Sale completed for $${Number(sale.total_amount).toFixed(2)} via ${sale.payment_method}`,
        metadata: {
          total_amount: sale.total_amount,
          payment_method: sale.payment_method,
          items_count: sale.items?.length || 0,
          customer_id: sale.customer_id,
        },
        severity: "success",
        ...requestInfo,
      });
      
      res.status(201).json({ success: true, data: sale });
    } catch (error) {
      next(error);
    }
  }

  async getSales(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const startDate = req.query.startDate
        ? new Date(req.query.startDate as string)
        : undefined;
      const endDate = req.query.endDate
        ? new Date(req.query.endDate as string)
        : undefined;

      const sales = await this.saleService.getSales(
        req.tenantId!,
        startDate,
        endDate
      );
      res.status(200).json({ success: true, data: sales });
    } catch (error) {
      next(error);
    }
  }

  async getSaleById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const sale = await this.saleService.getSaleById(
        req.params.id,
        req.tenantId!
      );
      res.status(200).json({ success: true, data: sale });
    } catch (error) {
      next(error);
    }
  }
}
