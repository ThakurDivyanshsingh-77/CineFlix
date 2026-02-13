import dotenv from "dotenv";

dotenv.config();

const requiredVars = ["MONGODB_URI", "JWT_SECRET", "TMDB_API_KEY"];

for (const name of requiredVars) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

export const env = {
  PORT: Number(process.env.PORT || 5000),
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  TOKEN_EXPIRES_IN: process.env.TOKEN_EXPIRES_IN || "7d",
  TMDB_API_KEY: process.env.TMDB_API_KEY,
  CLIENT_ORIGIN:
    process.env.CLIENT_ORIGIN || "http://localhost:5173,http://localhost:8080",
};
