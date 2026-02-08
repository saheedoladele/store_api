import { Router } from "express";
import { AuthController } from "./auth.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
const authController = new AuthController();

router.post("/register", (req, res, next) =>
  authController.register(req, res, next)
);
router.post("/login", (req, res, next) => authController.login(req, res, next));
router.post("/forgot-password", (req, res, next) =>
  authController.forgotPassword(req, res, next)
);
router.post("/reset-password", (req, res, next) =>
  authController.resetPassword(req, res, next)
);

// Two-factor authentication routes
router.post("/2fa/enable", authenticate, (req, res, next) =>
  authController.enableTwoFactor(req, res, next)
);
router.post("/2fa/verify-setup", authenticate, (req, res, next) =>
  authController.verifyTwoFactorSetup(req, res, next)
);
router.post("/2fa/disable", authenticate, (req, res, next) =>
  authController.disableTwoFactor(req, res, next)
);
router.post("/2fa/verify-login", (req, res, next) =>
  authController.verifyTwoFactorLogin(req, res, next)
);

export default router;
