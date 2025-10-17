import mongoose, { Document, Schema } from "mongoose";

export interface IComment extends Document {
  text: string;
  upvotes: number;
  created_at: Date;
  user_id: mongoose.Schema.Types.ObjectId;
  parent_comment_id?: mongoose.Schema.Types.ObjectId | null;
}

const commentSchema = new Schema<IComment>({
  text: { type: String, required: true },
  upvotes: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
  user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
  parent_comment_id: { type: Schema.Types.ObjectId, ref: "Comment", default: null }
});

const Comment = mongoose.model<IComment>("Comment", commentSchema);
export default Comment;
