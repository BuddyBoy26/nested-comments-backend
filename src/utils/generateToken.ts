import jwt from "jsonwebtoken";

export const generateToken = (id: string, email: string): string => {
  return jwt.sign({ id, email }, process.env.JWT_SECRET as string, { expiresIn: "1d" });
};

export const generateAdminToken = (adminId: string) => {
  return jwt.sign({ id: adminId, isAdmin: true }, process.env.JWT_SECRET!, {
    expiresIn: "7d",
  });
};
