import speakeasy from "speakeasy";
import QRCode from "qrcode";
import { AppError } from "../middleware/error.middleware";

/**
 * Generate a secret for 2FA
 */
export const generateTwoFactorSecret = (email: string, serviceName: string = "Store Management") => {
  const secret = speakeasy.generateSecret({
    name: `${serviceName} (${email})`,
    issuer: serviceName,
    length: 32,
  });

  return {
    secret: secret.base32,
    otpauth_url: secret.otpauth_url,
  };
};

/**
 * Generate QR code data URL for 2FA setup
 */
export const generateQRCode = async (otpauthUrl: string): Promise<string> => {
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);
    return qrCodeDataUrl;
  } catch (error) {
    throw new AppError("Failed to generate QR code", 500);
  }
};

/**
 * Verify 2FA token
 */
export const verifyTwoFactorToken = (secret: string, token: string): boolean => {
  try {
    return speakeasy.totp.verify({
      secret,
      encoding: "base32",
      token,
      window: 2, // Allow 2 time steps (60 seconds) of tolerance
    });
  } catch (error) {
    return false;
  }
};

/**
 * Generate backup codes for 2FA
 */
export const generateBackupCodes = (count: number = 10): string[] => {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    // Generate 8-digit backup codes
    const code = Math.floor(10000000 + Math.random() * 90000000).toString();
    codes.push(code);
  }
  return codes;
};
