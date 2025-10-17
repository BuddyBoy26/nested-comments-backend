import mongoose, { Document, Schema } from "mongoose";

export interface IComment extends Document {
  _id: number;
  text: string;
  upvotes: number;
  created_at: Date;
  user_id: string; // UUID string
  parent_id?: number | null;
}

const commentSchema = new Schema<IComment>({
  _id: { type: Number, required: true },
  text: { type: String, required: true },
  upvotes: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
  user_id: { type: String, required: true }, // UUID
  parent_id: { type: Number, default: null },
});

const Comment = mongoose.model<IComment>("Comment", commentSchema);
export default Comment;
