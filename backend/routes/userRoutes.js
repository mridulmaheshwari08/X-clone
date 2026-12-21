
const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/user");
const protect = require("../config/authMiddleware");

const router = express.Router();

// Complete onboarding
router.put("/onboarding", protect, async (req, res) => {
    try {
        const { name, bio } = req.body;

        const user = await User.findByIdAndUpdate(
            req.userId,
            {
                name,
                bio,
                onboarded: true
            },
            { new: true, runValidators: true }
        ).select("-password");

        res.json({
            message: "Onboarding completed!",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Onboarding failed."
        });
    }
});

// Update profile
router.put("/profile", protect, async (req, res) => {
    try {
        const { name, bio } = req.body;

        const updates = {};

        if (name !== undefined) updates.name = name;
        if (bio !== undefined) updates.bio = bio;

        const user = await User.findByIdAndUpdate(
            req.userId,
            updates,
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        res.json({
            message: "Profile updated!",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Profile update failed."
        });
    }
});

// Get profile by username
router.get("/:handle", async (req, res) => {
    try {
        const user = await User.findOne({
            username: req.params.handle.toLowerCase()
        }).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        res.json({
            id: user._id,
            name: user.name,
            username: user.username,
            bio: user.bio,
            followersCount: user.followers.length,
            followingCount: user.following.length,
            onboarded: user.onboarded,
            createdAt: user.createdAt
        });

    } catch (error) {
        res.status(500).json({
            message: "Could not fetch profile."
        });
    }
});

// Follow or unfollow a user
router.post("/:id/follow", protect, async (req, res) => {
    try {
        const targetId = req.params.id;
        const currentId = req.userId;

        if (!mongoose.Types.ObjectId.isValid(targetId)) {
            return res.status(400).json({
                message: "Invalid user ID."
            });
        }

        if (targetId === currentId.toString()) {
            return res.status(400).json({
                message: "You cannot follow yourself."
            });
        }

        const targetUser = await User.findById(targetId);
        const currentUser = await User.findById(currentId);

        if (!targetUser || !currentUser) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const alreadyFollowing = currentUser.following.some(
            id => id.toString() === targetId
        );

        if (alreadyFollowing) {
            await User.findByIdAndUpdate(currentId, {
                $pull: { following: targetId }
            });

            await User.findByIdAndUpdate(targetId, {
                $pull: { followers: currentId }
            });
        } else {
            await User.findByIdAndUpdate(currentId, {
                $addToSet: { following: targetId }
            });

            await User.findByIdAndUpdate(targetId, {
                $addToSet: { followers: currentId }
            });
        }

        res.json({
            message: alreadyFollowing ? "Unfollowed user." : "Following user.",
            following: !alreadyFollowing
        });

    } catch (error) {
        res.status(500).json({
            message: "Follow action failed."
        });
    }
});

module.exports = router;
