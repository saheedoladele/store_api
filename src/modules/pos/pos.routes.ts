import { Router } from "express";
import { SaleController } from "./sale.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
const saleController = new SaleController();

router.post("/sales", authenticate, (req, res, next) =>
  saleController.createSale(req, res, next)
);
router.get("/sales", authenticate, (req, res, next) =>
  saleController.getSales(req, res, next)
);
router.get("/sales/:id", authenticate, (req, res, next) =>
  saleController.getSaleById(req, res, next)
);

export default router;
