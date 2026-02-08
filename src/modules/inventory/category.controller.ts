import { Response, NextFunction } from "express";
import { CategoryService } from "./category.service";
import { CreateCategoryDto, UpdateCategoryDto } from "./category.dto";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { AppError } from "../../middleware/error.middleware";
import { AuthRequest } from "../../middleware/auth.middleware";
import { logActivity, getRequestInfo } from "../../utils/activity-logger";

export class CategoryController {
  private categoryService = new CategoryService();

  async createCategory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(CreateCategoryDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const category = await this.categoryService.createCategory(
        dto,
        req.tenantId!
      );
      
      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "category.created",
        entityType: "category",
        entityId: category.id,
        description: `Category "${category.name}" was created`,
        severity: "success",
        ...requestInfo,
      });
      
      res.status(201).json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  }

  async getCategories(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const categories = await this.categoryService.getCategories(req.tenantId!);
      res.status(200).json({ success: true, data: categories });
    } catch (error) {
      next(error);
    }
  }

  async getCategoryById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const category = await this.categoryService.getCategoryById(
        req.params.id,
        req.tenantId!
      );
      res.status(200).json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  }

  async updateCategory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(UpdateCategoryDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const category = await this.categoryService.updateCategory(
        req.params.id,
        dto,
        req.tenantId!
      );
      
      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "category.updated",
        entityType: "category",
        entityId: category.id,
        description: `Category "${category.name}" was updated`,
        metadata: { changes: Object.keys(dto) },
        severity: "info",
        ...requestInfo,
      });
      
      res.status(200).json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  }

  async deleteCategory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await this.categoryService.deleteCategory(
        req.params.id,
        req.tenantId!
      );
      
      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "category.deleted",
        entityType: "category",
        entityId: req.params.id,
        description: `Category with ID ${req.params.id} was deleted`,
        severity: "warning",
        ...requestInfo,
      });
      
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}
