import dotenv from "dotenv";

dotenv.config();

const requiredVariables = ["MONGODB_URI", "JWT_SECRET", "REDIS_URL"];

const missingVariables = requiredVariables.filter((name) => !process.env[name]);

if (missingVariables.length > 0) {
  console.error(
    `Missing environment variables : ${missingVariables.join(", ")}`,
  );
  console.error("Please add them to server/.env and restart");
  process.exit(1);
}

const env = {
  PORT: process.env.PORT || 5002,
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  REDIS_URL: process.env.REDIS_URL,
  SMTP_HOST : process.env.SMTP_HOST,
  SMTP_PORT : Number(process.env.SMTP_PORT) ||587,
  SMTP_USER : process.env.SMTP_USER,
  SMTP_PASS : process.env.SMTP_PASS,
  EMAIL_FROM : process.env.EMAIL_FROM || process.env.SMTP_USER,
};

export default env;
