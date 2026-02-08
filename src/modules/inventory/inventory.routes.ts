import { Router } from "express";
import { ProductController } from "./product.controller";
import { CategoryController } from "./category.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
const productController = new ProductController();
const categoryController = new CategoryController();

// Product routes
router.post("/products", authenticate, (req, res, next) =>
  productController.createProduct(req, res, next)
);
router.get("/products", authenticate, (req, res, next) =>
  productController.getProducts(req, res, next)
);
router.get("/products/low-stock", authenticate, (req, res, next) =>
  productController.getLowStockProducts(req, res, next)
);
router.get("/products/:id", authenticate, (req, res, next) =>
  productController.getProductById(req, res, next)
);
router.put("/products/:id", authenticate, (req, res, next) =>
  productController.updateProduct(req, res, next)
);
router.delete("/products/:id", authenticate, (req, res, next) =>
  productController.deleteProduct(req, res, next)
);

// Category routes
router.post("/categories", authenticate, (req, res, next) =>
  categoryController.createCategory(req, res, next)
);
router.get("/categories", authenticate, (req, res, next) =>
  categoryController.getCategories(req, res, next)
);
router.get("/categories/:id", authenticate, (req, res, next) =>
  categoryController.getCategoryById(req, res, next)
);
router.put("/categories/:id", authenticate, (req, res, next) =>
  categoryController.updateCategory(req, res, next)
);
router.delete("/categories/:id", authenticate, (req, res, next) =>
  categoryController.deleteCategory(req, res, next)
);

export default router;
