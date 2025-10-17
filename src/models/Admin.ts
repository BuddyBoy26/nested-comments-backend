import mongoose from "mongoose";

export interface IAdmin extends mongoose.Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  created_at: Date;
}

const adminSchema = new mongoose.Schema<IAdmin>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  created_at: { type: Date, default: Date.now },
});

export default mongoose.model<IAdmin>("Admin", adminSchema, "admins");
