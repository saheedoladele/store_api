import "reflect-metadata";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { config } from "dotenv";
import { initializeDatabase, closeDatabase } from "./config/database";
import routes from "./routes";
import { errorHandler, notFound } from "./middleware/error.middleware";

config();

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(helmet());

// CORS configuration - supports multiple origins
const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) {
      return callback(null, true);
    }

    const allowedOrigins = process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim())
      : ["https://storixstore.netlify.app", "http://localhost:8000"];

    // Check if the origin is in the allowed list
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (logos)
app.use("/uploads", express.static("uploads"));

// Health check endpoint (root level)
app.get("/health", async (req, res) => {
  try {
    const { AppDataSource } = await import("./config/data-source");
    const healthStatus = {
      status: "ok",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || "development",
      version: process.env.npm_package_version || "1.0.0",
      services: {
        database: "unknown",
      },
    };

    // Check database connection
    try {
      if (AppDataSource.isInitialized) {
        await AppDataSource.query("SELECT 1");
        healthStatus.services.database = "connected";
      } else {
        healthStatus.services.database = "not_initialized";
      }
    } catch (error) {
      healthStatus.services.database = "disconnected";
      healthStatus.status = "degraded";
    }

    const statusCode = healthStatus.status === "ok" ? 200 : 503;
    res.status(statusCode).json(healthStatus);
  } catch (error) {
    res.status(503).json({
      status: "error",
      timestamp: new Date().toISOString(),
      message: "Health check failed",
    });
  }
});

// Routes
app.use("/api", routes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    await initializeDatabase();
    
    // Verify email service connection (non-blocking)
    const { emailService } = await import("./services/email.service");
    emailService.verifyConnection().then((isConnected) => {
      if (isConnected) {
        console.log("✅ Email service connected");
      } else {
        console.log("⚠️  Email service not available (check EMAIL_* env variables)");
      }
    }).catch(() => {
      // Email service verification failed, but don't block server startup
    });
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📝 Environment: ${process.env.NODE_ENV || "development"}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  await closeDatabase();
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("SIGINT received, shutting down gracefully");
  await closeDatabase();
  process.exit(0);
});
