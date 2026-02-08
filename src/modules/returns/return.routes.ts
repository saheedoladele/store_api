import { Router } from "express";
import { ReturnController } from "./return.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
const returnController = new ReturnController();

router.post("/returns", authenticate, (req, res, next) =>
  returnController.createReturn(req, res, next)
);
router.get("/returns", authenticate, (req, res, next) =>
  returnController.getReturns(req, res, next)
);
router.get("/returns/:id", authenticate, (req, res, next) =>
  returnController.getReturnById(req, res, next)
);
router.post("/returns/:id/approve", authenticate, (req, res, next) =>
  returnController.approveReturn(req, res, next)
);
router.patch("/returns/:id/status", authenticate, (req, res, next) =>
  returnController.updateReturnStatus(req, res, next)
);

export default router;
