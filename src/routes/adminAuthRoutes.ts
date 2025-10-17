import express, { Request, Response } from "express";
import bcrypt from "bcrypt";
import Admin, { IAdmin } from "../models/Admin.js";
import { generateAdminToken } from "../utils/generateToken.js";

const router = express.Router();

// Register new admin
router.post("/register", async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    const existing = await Admin.findOne({ email });
    if (existing) return res.status(400).json({ message: "Admin already exists" });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const admin = await Admin.create({ name, email, passwordHash });

    res.status(201).json({ message: "Admin created", admin });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unexpected error";
    res.status(500).json({ error: msg });
  }
});

// Login admin
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) return res.status(401).json({ message: "Invalid credentials" });

    const token = generateAdminToken(admin._id.toString());
    res.json({ token, admin });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unexpected error";
    res.status(500).json({ error: msg });
  }
});

export default router;
