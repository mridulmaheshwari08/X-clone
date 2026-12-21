
const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },

    text: {
        type: String,
        required: true,
        trim: true,
        maxlength: 280
    },

    parentPostId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "post",
        default: null
    },

    repostOf: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "post",
        default: null
    },

    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }],

    bookmarks: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }],

    hashtags: [{
        type: String
    }],

    mentions: [{
        type: String
    }],

    views: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("post", postSchema);
