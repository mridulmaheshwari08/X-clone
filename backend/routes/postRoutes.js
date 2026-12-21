
const express = require("express");
const mongoose = require("mongoose");
const Post = require("../models/post");
const User = require("../models/user");
const protect = require("../config/authMiddleware");

const router = express.Router();

// CREATE POST
router.post("/", protect, async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                message: "Post cannot be empty."
            });
        }

        if (text.trim().length > 280) {
            return res.status(400).json({
                message: "Post cannot exceed 280 characters."
            });
        }

        const hashtags = [
            ...text.matchAll(/#([a-zA-Z0-9_]+)/g)
        ].map(match => match[1].toLowerCase());

        const mentions = [
            ...text.matchAll(/@([a-zA-Z0-9_]+)/g)
        ].map(match => match[1].toLowerCase());

        const post = await Post.create({
            author: req.userId,
            text: text.trim(),
            hashtags,
            mentions
        });

        const populatedPost = await post.populate(
            "author",
            "name username"
        );

        res.status(201).json({
            message: "Post created successfully!",
            post: populatedPost
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Could not create post."
        });
    }
});

// GET HOME FEED
router.get("/feed", protect, async (req, res) => {
    try {
        const tab = req.query.tab || "foryou";

        let query = { parentPostId: null };

        if (tab === "following") {
            const currentUser = await User.findById(req.userId);

            if (!currentUser) {
                return res.status(404).json({
                    message: "User not found."
                });
            }

            const followingIds = [
                ...currentUser.following,
                req.userId
            ];

            query.author = { $in: followingIds };
        } else if (tab !== "foryou") {
            return res.status(400).json({
                message: "Invalid feed tab."
            });
        }

        const posts = await Post.find(query)
            .populate("author", "name username")
            .sort({ createdAt: -1 })
            .limit(50);

        res.json({
            count: posts.length,
            posts
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Could not fetch feed."
        });
    }
});

// GET A POST AND ITS REPLIES
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid post ID."
            });
        }

        const post = await Post.findById(id)
            .populate("author", "name username");

        if (!post) {
            return res.status(404).json({
                message: "Post not found."
            });
        }

        const replies = await Post.find({
            parentPostId: id
        })
            .populate("author", "name username")
            .sort({ createdAt: 1 });

        res.json({ post, replies });

    } catch (error) {
        res.status(500).json({
            message: "Could not fetch post."
        });
    }
});

// REPLY TO A POST
router.post("/:id/replies", protect, async (req, res) => {
    try {
        const { id } = req.params;
        const { text } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid post ID."
            });
        }

        if (!text || !text.trim() || text.trim().length > 280) {
            return res.status(400).json({
                message: "Reply must contain 1–280 characters."
            });
        }

        const parentPost = await Post.findById(id);

        if (!parentPost) {
            return res.status(404).json({
                message: "Original post not found."
            });
        }

        const reply = await Post.create({
            author: req.userId,
            text: text.trim(),
            parentPostId: id
        });

        await reply.populate("author", "name username");

        res.status(201).json({
            message: "Reply added successfully!",
            reply
        });

    } catch (error) {
        res.status(500).json({
            message: "Could not add reply."
        });
    }
});

// DELETE YOUR OWN POST
router.delete("/:id", protect, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid post ID."
            });
        }

        const post = await Post.findById(id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found."
            });
        }

        if (post.author.toString() !== req.userId.toString()) {
            return res.status(403).json({
                message: "You can only delete your own posts."
            });
        }

        await Post.deleteOne({ _id: id });

        // Also delete replies belonging to this post.
        await Post.deleteMany({ parentPostId: id });

        res.json({
            message: "Post deleted successfully."
        });

    } catch (error) {
        res.status(500).json({
            message: "Could not delete post."
        });
    }
});

module.exports = router;
