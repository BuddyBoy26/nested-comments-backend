import express, { Request, Response } from "express";
import Comment, { IComment } from "../models/Comment";
import User from "../models/User";
import { protect } from "../middleware/authMiddleware";
import { adminProtect } from "../middleware/adminAuth";

const router = express.Router();

interface CommentResponse {
  id: number;
  text: string;
  upvotes: number;
  created_at: Date;
  user_id: {
    id: string;
    name: string;
    avatar: string;
  };
  parent_id: string | null;
  replies: CommentResponse[];
}

// ✅ GET /api/comments — fetch full hierarchical comment tree
router.get("/", async (_req: Request, res: Response) => {
  console.log("📥 Fetching top-level comments from MongoDB...");
  try {
    // Fetch ALL comments (we need them to build the tree)
    const comments = await Comment.find().lean<IComment[]>();
    const users = await User.find().lean();

    console.log(`✅ Found ${comments.length} comments, ${users.length} users.`);

    // Build user map for quick access
    const userMap = new Map(users.map((u) => [u.id, u]));

    // Step 1: Create a flat map of all comments
    const map: Record<string, CommentResponse> = {};

    for (const c of comments) {
      const user = userMap.get(c.user_id as unknown as string);
      map[c._id.toString()] = {
        id: c.id,
        text: c.text,
        upvotes: c.upvotes,
        created_at: c.created_at,
        user_id: user
          ? {
              id: user.id,
              name: user.name,
              avatar: user.avatar ?? "https://via.placeholder.com/40",
            }
          : {
              id: "unknown",
              name: "Unknown User",
              avatar: "https://via.placeholder.com/40",
            },
        parent_id: c.parent_id ? String(c.parent_id) : null,
        replies: [],
      };
    }

    // Step 2: Link replies to parents
    for (const c of comments) {
      const parentId = c.parent_id ? String(c.parent_id) : null;
      if (parentId && map[parentId]) {
        map[parentId].replies.push(map[c._id.toString()]);
      }
    }

    // Step 3: Filter only top-level comments (parent_id: null)
    const topLevelComments = Object.values(map).filter(
      (c) => c.parent_id === null
    );

    console.log(
      `🌳 Built tree with ${topLevelComments.length} top-level comments.`
    );
    res.json(topLevelComments);
  } catch (err) {
    console.error("❌ Error fetching comments:", err);
    const message = err instanceof Error ? err.message : "Unexpected error";
    res.status(500).json({ message, error: message });
  }
});


// ✅ POST /api/comments — add comment or reply
router.post(
  "/",
  protect,
  async (
    req: Request<unknown, unknown, { text: string; parent_id?: string }>,
    res: Response
  ) => {
    try {
      const { text, parent_id } = req.body;
      const userId = req.user!.id; // now a string UUID

      const newComment = await Comment.create({
        text,
        user_id: userId,
        parent_id: parent_id || null,
        created_at: new Date(),
        upvotes: 0,
      });

      res.status(201).json(newComment);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unexpected error";
      console.error("❌ Error creating comment:", message);
      res.status(500).json({ message, error: message });
    }
  }
);

// ✅ PATCH /api/comments/:id/upvote
router.patch(
  "/:id/upvote",
  protect,
  async (
    req: Request<{ id: string }>,
    res: Response<{ message: string; upvotes?: number; error?: string }>
  ) => {
    try {
      const comment = await Comment.findById(req.params.id);
      if (!comment) {
        return res.status(404).json({ message: "Comment not found" });
      }

      comment.upvotes += 1;
      await comment.save();

      res.json({ message: "Upvoted successfully", upvotes: comment.upvotes });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unexpected error";
      console.error("❌ Error upvoting comment:", message);
      res.status(500).json({ message, error: message });
    }
  }
);

// ✅ DELETE /api/comments/:id — admin only
router.delete("/:id", protect, adminProtect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    await comment.deleteOne();
    res.json({ message: "Comment deleted" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error";
    console.error("❌ Error deleting comment:", message);
    res.status(500).json({ message, error: message });
  }
});

export default router;
