import express, { Request, Response } from "express";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import User, { IUser } from "../models/User";
import { generateToken } from "../utils/generateToken";

const router = express.Router();

interface RegisterBody {
  name: string;
  email: string;
  password: string;
}

interface LoginBody {
  email: string;
  password: string;
}

interface AuthResponse {
  message?: string;
  token?: string;
  user?: IUser;
  error?: string;
}

// Helper to safely extract ObjectId as string
const toIdString = (id: mongoose.Types.ObjectId | string | undefined): string => {
  if (!id) return "";
  if (typeof id === "string") return id;
  return id.toString();
};

// REGISTER
router.post(
  "/register",
  async (req: Request<unknown, unknown, RegisterBody>, res: Response<AuthResponse>) => {
    try {
      const { name, email, password } = req.body;

      const existing = await User.findOne({ email });
      if (existing) {
        res.status(400).json({ message: "User already exists" });
        return;
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const user = await User.create({ name, email, passwordHash });
      res.status(201).json({ message: "User registered", user });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unexpected error";
      res.status(500).json({ error: message });
    }
  }
);

// LOGIN
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // 1. No email in request
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    // 2. Look for a user with this email
    const user = await User.findOne({ email });

    // 3. User exists but has no email field
    if (!user) {
      return res.status(404).json({ message: "Cannot login: user not found" });
    }

    // 4. User exists but doesn’t have email in DB (legacy or imported)
    if (!user.email) {
      return res.status(403).json({
        message:
          "This user does not have a registered email. Please contact support or register properly.",
      });
    }

    // 5. User found, email matches — validate password
    const valid = await bcrypt.compare(password, user.passwordHash || "");
    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // 6. Success → issue JWT
    const token = generateToken(user._id.toString(), user.email);
    res.json({ token, user });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error";
    res.status(500).json({ error: message });
  }
});


export default router;
