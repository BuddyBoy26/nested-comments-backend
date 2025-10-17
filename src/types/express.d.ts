import { IAdmin } from "../models/Admin";

// Extend the global Express namespace to include our custom fields
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
      };
      admin?: {
        id: string;
      };
    }
  }
}

export {};
