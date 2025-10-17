import mongoose from "mongoose";

export interface IUser extends mongoose.Document {
  _id: mongoose.Types.ObjectId;  // ✅ explicitly declare this
  id: string; // your UUI
  name: string;
  email?: string;
  passwordHash?: string;
  avatar?: string;
  created_at: Date;
}

const userSchema = new mongoose.Schema<IUser>({
  id: { type: String, required: true, unique: true }, // your UUID
  name: { type: String, required: true },
  email: { type: String, unique: true, sparse: true },
  passwordHash: { type: String },
  avatar: String,
  created_at: { type: Date, default: Date.now },
});
// user model
const User = mongoose.model<IUser>("User", userSchema);
export default User;

