import { DataSource } from "typeorm";
import { config } from "dotenv";
import path from "path";

config();

export const AppDataSource = new DataSource({
  type: "postgres",
  url: process.env.DATABASE_URL || "postgresql://saheedbaba:nkY3b7r34pE6HmzGUIONsHKNKq9rO93i@dpg-d5l0p4mmcj7s73a9u8s0-a.oregon-postgres.render.com/store_management",
  ssl: {
    rejectUnauthorized: false,
  },
  synchronize: process.env.NODE_ENV === "development",
  logging: process.env.NODE_ENV === "development",
  entities: [
    process.env.NODE_ENV === "production"
      ? path.join(__dirname, "../entities/**/*.entity.js")
      : path.join(__dirname, "../entities/**/*.entity.ts"),
  ],
  migrations: [
    process.env.NODE_ENV === "production"
      ? path.join(__dirname, "../migrations/**/*.js")
      : path.join(__dirname, "../migrations/**/*.ts"),
  ],
  subscribers: [
    process.env.NODE_ENV === "production"
      ? path.join(__dirname, "../subscribers/**/*.js")
      : path.join(__dirname, "../subscribers/**/*.ts"),
  ],
});
