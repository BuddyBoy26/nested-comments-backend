import mongoose, { Document, Schema } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  avatar?: string;
  created_at: Date;
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  avatar: { type: String, default: "https://i.pravatar.cc/100" },
  created_at: { type: Date, default: Date.now }
});

const User = mongoose.model<IUser>("User", userSchema);
export default User;
