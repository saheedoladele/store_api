import nodemailer from "nodemailer";
import { AppError } from "../middleware/error.middleware";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    // Get email configuration from environment variables
    const emailHost = process.env.MAIL_HOST;
    const emailPort = process.env.MAIL_PORT ? parseInt(process.env.MAIL_PORT) : 587;
    const emailSecure = process.env.MAIL_SECURE === "true";
    const emailUser = process.env.EMAIL_USERNAME;
    const emailPassword = process.env.EMAIL_PASSWORD;
    const emailFrom = process.env.EMAIL_FROM_ADDRESS || emailUser;

    // Check if email is configured
    if (!emailHost || !emailUser || !emailPassword) {
      console.warn("⚠️  Email service not configured. Email functionality will be disabled.");
      console.warn("   Please set MAIL_HOST, MAIL_USER, and MAIL_PASSWORD in your .env file");
      return;
    }

    try {
      this.transporter = nodemailer.createTransport({
        host: emailHost,
        port: emailPort,
        secure: emailSecure, // true for 465, false for other ports
        auth: {
          user: emailUser,
          pass: emailPassword,
        },
        // For Gmail, you may need to use an App Password instead of regular password
        // For other providers, adjust settings as needed
      });

      console.log("✅ Email service initialized");
    } catch (error) {
      console.error("❌ Failed to initialize email service:", error);
    }
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    if (!this.transporter) {
      // In development, log the email instead of sending
      if (process.env.NODE_ENV === "development") {
        console.log("\n📧 Email would be sent:");
        console.log("To:", options.to);
        console.log("Subject:", options.subject);
        console.log("Body:", options.text || options.html);
        console.log("---\n");
        return;
      }
      throw new AppError("Email service is not configured", 500);
    }

    const emailFrom = process.env.EMAIL_FROM || process.env.EMAIL_USER || "noreply@storemanagement.com";

    try {
      const info = await this.transporter.sendMail({
        from: emailFrom,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text || this.htmlToText(options.html),
      });

      console.log("✅ Email sent successfully:", info.messageId);
    } catch (error) {
      console.error("❌ Failed to send email:", error);
      throw new AppError("Failed to send email", 500);
    }
  }

  async sendPasswordResetEmail(email: string, resetUrl: string, userName?: string): Promise<void> {
    const subject = "Reset Your Password - Store Management System";
    const html = this.getPasswordResetTemplate(resetUrl, userName);

    await this.sendEmail({
      to: email,
      subject,
      html,
    });
  }

  async sendWelcomeEmail(email: string, userName: string, tenantName: string): Promise<void> {
    const subject = `Welcome to ${tenantName} - Store Management System`;
    const html = this.getWelcomeEmailTemplate(userName, tenantName);

    await this.sendEmail({
      to: email,
      subject,
      html,
    });
  }

  private getPasswordResetTemplate(resetUrl: string, userName?: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f4f4f4;
    }
    .container {
      background-color: #ffffff;
      border-radius: 8px;
      padding: 30px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
    }
    .logo {
      font-size: 24px;
      font-weight: bold;
      color: #2563eb;
      margin-bottom: 10px;
    }
    h1 {
      color: #1f2937;
      font-size: 24px;
      margin: 0;
    }
    .content {
      margin: 20px 0;
    }
    .button {
      display: inline-block;
      padding: 12px 30px;
      background-color: #2563eb;
      color: #ffffff;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 600;
      margin: 20px 0;
      text-align: center;
    }
    .button:hover {
      background-color: #1d4ed8;
    }
    .link {
      color: #2563eb;
      word-break: break-all;
    }
    .footer {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      font-size: 14px;
      color: #6b7280;
      text-align: center;
    }
    .warning {
      background-color: #fef3c7;
      border-left: 4px solid #f59e0b;
      padding: 12px;
      margin: 20px 0;
      border-radius: 4px;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">Store Management System</div>
      <h1>Reset Your Password</h1>
    </div>
    
    <div class="content">
      ${userName ? `<p>Hello ${userName},</p>` : "<p>Hello,</p>"}
      
      <p>We received a request to reset your password for your Store Management System account.</p>
      
      <p>Click the button below to reset your password:</p>
      
      <div style="text-align: center;">
        <a href="${resetUrl}" class="button">Reset Password</a>
      </div>
      
      <p>Or copy and paste this link into your browser:</p>
      <p><a href="${resetUrl}" class="link">${resetUrl}</a></p>
      
      <div class="warning">
        <strong>⚠️ Important:</strong> This link will expire in 1 hour. If you didn't request a password reset, please ignore this email.
      </div>
      
      <p>If you're having trouble clicking the button, copy and paste the URL above into your web browser.</p>
    </div>
    
    <div class="footer">
      <p>This is an automated message, please do not reply to this email.</p>
      <p>&copy; ${new Date().getFullYear()} Store Management System. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    `;
  }

  private getWelcomeEmailTemplate(userName: string, tenantName: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Store Management System</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f4f4f4;
    }
    .container {
      background-color: #ffffff;
      border-radius: 8px;
      padding: 30px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
    }
    .logo {
      font-size: 24px;
      font-weight: bold;
      color: #2563eb;
      margin-bottom: 10px;
    }
    h1 {
      color: #1f2937;
      font-size: 24px;
      margin: 0;
    }
    .content {
      margin: 20px 0;
    }
    .footer {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      font-size: 14px;
      color: #6b7280;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">Store Management System</div>
      <h1>Welcome, ${userName}!</h1>
    </div>
    
    <div class="content">
      <p>Thank you for joining <strong>${tenantName}</strong> on Store Management System!</p>
      
      <p>Your account has been successfully created. You can now access all the features of our platform:</p>
      
      <ul>
        <li>Manage your inventory</li>
        <li>Process sales at the point of sale</li>
        <li>Track customer information</li>
        <li>Generate reports and analytics</li>
        <li>And much more!</li>
      </ul>
      
      <p>If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
      
      <p>Welcome aboard!</p>
    </div>
    
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} Store Management System. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    `;
  }

  private htmlToText(html: string): string {
    // Simple HTML to text converter
    return html
      .replace(/<style[^>]*>.*?<\/style>/gi, "")
      .replace(/<script[^>]*>.*?<\/script>/gi, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
  }

  async verifyConnection(): Promise<boolean> {
    if (!this.transporter) {
      return false;
    }

    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error("Email service connection verification failed:", error);
      return false;
    }
  }
}

export const emailService = new EmailService();
