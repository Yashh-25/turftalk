// server/server.js

// --- 1. IMPORTS ---
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require("socket.io");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Import Mongoose Models
const ChatMessage = require('./models/chatMessage.model');
const groupsRouter = require('./routes/groups');
const usersRouter = require('./routes/users');


// --- 2. INITIALIZATIONS ---
const app = express();
const server = http.createServer(app);
const port = process.env.PORT || 5000;

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI("AIzaSyA87QPYQvrUy_QOY-bO62sq59BspAAvFUw");


// --- 3. MIDDLEWARE ---
app.use(cors());
app.use(express.json());


// --- 4. DATABASE CONNECTION ---
const uri = "mongodb+srv://Yash_123:Sharma%402505@odoo.dkvkpfl.mongodb.net/turf_talk";

// FIX #1: Removed deprecated Mongoose options to clean up warnings
mongoose.connect(uri);
const connection = mongoose.connection;
connection.once('open', () => {
  console.log("MongoDB database connection established successfully");
})


// --- 5. API ROUTES ---
// Gemini API endpoint
app.post("/api/gemini-chat", async (req, res) => {
    try {
        const { message } = req.body;
        
        // FIX #2: Updated the model name to a current, recommended version
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });

        const result = await model.generateContent(message);
        const response = await result.response;
        const text = response.text();
        res.json({ message: text });
    } catch (error) {
        console.error("Gemini API Error:", error);
        res.status(500).json({ error: "Failed to fetch response from AI" });
    }
});

// Message history route
app.get('/messages/:groupId', async (req, res) => {
    try {
        const messages = await ChatMessage.find({ group: req.params.groupId })
            .populate('user')
            .sort({ createdAt: 1 });
        res.json(messages);
    } catch (err) {
        res.status(400).json('Error: ' + err);
    }
});

// Use imported routers
app.use('/groups', groupsRouter);
app.use('/users', usersRouter);


// --- 6. SOCKET.IO CONNECTION LOGIC ---
io.on('connection', (socket) => {
  console.log(`User Connected: ${socket.id}`);

  socket.on('join_group', (groupId) => {
    socket.join(groupId);
    console.log(`User with ID: ${socket.id} joined group: ${groupId}`);
  });

  socket.on('send_message', async (data) => {
    const newMessage = new ChatMessage({
        group: data.group,
        user: data.user,
        message: data.message
    });
    await newMessage.save();
    
    const savedMessage = await ChatMessage.findById(newMessage._id).populate('user');
    io.to(data.group).emit('receive_message', savedMessage);
  });

  socket.on('disconnect', () => {
    console.log('User Disconnected', socket.id);
  });
});


// --- 7. START SERVER ---
server.listen(port, () => {
    console.log(`Server is running on port: ${port}`);
});