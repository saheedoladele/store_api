import { Response, NextFunction } from "express";
import { ProductService } from "./product.service";
import { CreateProductDto, UpdateProductDto } from "./product.dto";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { AppError } from "../../middleware/error.middleware";
import { AuthRequest } from "../../middleware/auth.middleware";
import { logActivity, getRequestInfo } from "../../utils/activity-logger";

export class ProductController {
  private productService = new ProductService();

  async createProduct(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(CreateProductDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const product = await this.productService.createProduct(
        dto,
        req.tenantId!,
        req.user!.id
      );
      
      if (!product) {
        throw new AppError("Failed to create product", 500);
      }
      
      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "product.created",
        entityType: "product",
        entityId: product.id,
        description: `Product "${product.name}" (SKU: ${product.sku}) was created`,
        metadata: { sku: product.sku, price: product.price },
        severity: "success",
        ...requestInfo,
      });
      
      res.status(201).json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  }

  async getProducts(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const categoryId = req.query.categoryId as string | undefined;
      const products = await this.productService.getProducts(
        req.tenantId!,
        categoryId
      );
      res.status(200).json({ success: true, data: products });
    } catch (error) {
      next(error);
    }
  }

  async getProductById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const product = await this.productService.getProductById(
        req.params.id,
        req.tenantId!
      );
      res.status(200).json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  }

  async updateProduct(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = plainToInstance(UpdateProductDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new AppError(
          errors.map((e) => Object.values(e.constraints || {})).flat().join(", "),
          400
        );
      }

      const product = await this.productService.updateProduct(
        req.params.id,
        dto,
        req.tenantId!,
        req.user!.id
      );
      
      if (!product) {
        throw new AppError("Product not found", 404);
      }
      
      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "product.updated",
        entityType: "product",
        entityId: product.id,
        description: `Product "${product.name}" (SKU: ${product.sku}) was updated`,
        metadata: { changes: Object.keys(dto) },
        severity: "info",
        ...requestInfo,
      });
      
      res.status(200).json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  }

  async deleteProduct(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await this.productService.deleteProduct(
        req.params.id,
        req.tenantId!
      );
      
      // Log activity
      const requestInfo = getRequestInfo(req);
      await logActivity({
        tenantId: req.tenantId!,
        userId: req.user!.id,
        action: "product.deleted",
        entityType: "product",
        entityId: req.params.id,
        description: `Product with ID ${req.params.id} was deleted`,
        severity: "warning",
        ...requestInfo,
      });
      
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getLowStockProducts(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const products = await this.productService.getLowStockProducts(req.tenantId!);
      res.status(200).json({ success: true, data: products });
    } catch (error) {
      next(error);
    }
  }
}
