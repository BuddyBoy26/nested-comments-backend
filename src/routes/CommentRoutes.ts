import express, { Request, Response } from "express";
import Comment from "../models/Comment.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Fetch all comments (hierarchical)
router.get("/", async (_req: Request, res: Response) => {
  try {
    const comments = await Comment.find().populate("user_id", "name avatar");
    const map: Record<string, any> = {};
    const roots: any[] = [];

    comments.forEach(c => (map[c._id] = { ...c.toObject(), replies: [] }));
    comments.forEach(c =>
      c.parent_comment_id
        ? map[c.parent_comment_id]?.replies.push(map[c._id])
        : roots.push(map[c._id])
    );

    res.json(roots);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Add comment/reply
router.post("/", protect, async (req: Request, res: Response) => {
  try {
    const { text, parent_comment_id } = req.body;
    const comment = await Comment.create({
      text,
      user_id: req.user!.id,
      parent_comment_id: parent_comment_id || null
    });
    res.status(201).json(comment);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Upvote comment
router.patch("/:id/upvote", protect, async (req: Request, res: Response) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: "Comment not found" });
    comment.upvotes += 1;
    await comment.save();
    res.json({ message: "Upvoted", upvotes: comment.upvotes });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
