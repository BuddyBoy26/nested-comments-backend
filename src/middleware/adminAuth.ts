import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

interface AdminTokenPayload {
  id: string;
  isAdmin: boolean;
}

export const adminProtect = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization required" });
  }

  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as AdminTokenPayload;

    if (!decoded.isAdmin) return res.status(403).json({ message: "Forbidden" });

    req.admin = { id: decoded.id }; // ✅ now recognized by TS
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};
