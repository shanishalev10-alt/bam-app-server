import cors, { type CorsOptions } from "cors";

const allowedOrigins = new Set(["http://localhost:3000"]);

const options: CorsOptions = {
  origin(origin, callback) {
    callback(null, !origin ? false : allowedOrigins.has(origin) ? origin : false);
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 600
};

export const corsMiddleware = cors(options);
