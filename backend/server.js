const connectDB = require("./config/db");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const postRoutes = require("./routes/postRoutes");


// Create an Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication APIs
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("X Clone Backend is running!");
});

// Health-check route
app.get("/api/health", (req, res) => {
    res.json({
        status: "success",
        message: "Backend is working perfectly!"
    });
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
