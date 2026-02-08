import { Response, NextFunction } from "express";
import { CustomerService } from "./customer.service";
import { CreateCustomerDto, UpdateCustomerDto } from "./customer.dto";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { AppError } from "../../middleware/error.middleware";
import { AuthRequest } from "../../middleware/auth.middleware";
import { logActivity, getRequestInfo } from "../../utils/activity-logger";

export class CustomerController {
  private customerService = new CustomerService();

  async createCustomer(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(CreateCustomerDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const customer = await this.customerService.createCustomer(dto);
      
      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "customer.created",
        entityType: "customer",
        entityId: customer.id,
        description: `Customer "${customer.name}" was created`,
        severity: "success",
        ...requestInfo,
      });
      
      res.status(201).json({ success: true, data: customer });
    } catch (error) {
      next(error);
    }
  }

  async getCustomers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const search = req.query.search as string | undefined;
      const customers = await this.customerService.getCustomers(search);
      res.status(200).json({ success: true, data: customers });
    } catch (error) {
      next(error);
    }
  }

  async getCustomerById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const customer = await this.customerService.getCustomerById(req.params.id);
      res.status(200).json({ success: true, data: customer });
    } catch (error) {
      next(error);
    }
  }

  async updateCustomer(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(UpdateCustomerDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const customer = await this.customerService.updateCustomer(
        req.params.id,
        dto
      );
      
      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "customer.updated",
        entityType: "customer",
        entityId: customer.id,
        description: `Customer "${customer.name}" was updated`,
        metadata: { changes: Object.keys(dto) },
        severity: "info",
        ...requestInfo,
      });
      
      res.status(200).json({ success: true, data: customer });
    } catch (error) {
      next(error);
    }
  }

  async deleteCustomer(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await this.customerService.deleteCustomer(req.params.id);
      
      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "customer.deleted",
        entityType: "customer",
        entityId: req.params.id,
        description: `Customer with ID ${req.params.id} was deleted`,
        severity: "warning",
        ...requestInfo,
      });
      
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}
