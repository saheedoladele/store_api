import { Router } from "express";
import { CustomerController } from "./customer.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
const customerController = new CustomerController();

router.post("/customers", authenticate, (req, res, next) =>
  customerController.createCustomer(req, res, next)
);
router.get("/customers", authenticate, (req, res, next) =>
  customerController.getCustomers(req, res, next)
);
router.get("/customers/:id", authenticate, (req, res, next) =>
  customerController.getCustomerById(req, res, next)
);
router.put("/customers/:id", authenticate, (req, res, next) =>
  customerController.updateCustomer(req, res, next)
);
router.delete("/customers/:id", authenticate, (req, res, next) =>
  customerController.deleteCustomer(req, res, next)
);

export default router;
