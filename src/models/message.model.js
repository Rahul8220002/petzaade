// models/Chat.js
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auth",
        required: true
    },
    receiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auth",
        required: true
    },
    bookingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
        required: true
    },
    messageType: {
        type: String,
        enum: ["text", "image", "audio", "document", "location"],
        default: "text"
    },
    content: {
        type: String,
        required: true
    },
    mediaUrl: {
        type: String
    },
    location: {
        coordinates: [Number],
        address: String
    },
    read: {
        type: Boolean,
        default: false
    },
    delivered: {
        type: Boolean,
        default: false
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

const chatSchema = new mongoose.Schema({
    bookingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
        required: true,
        unique: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auth",
        required: true
    },
    groomerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auth",
        required: true
    },
    participants: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auth"
    }],
    lastMessage: {
        type: messageSchema,
        default: null
    },
    lastMessageTime: {
        type: Date,
        default: Date.now
    },
    unreadCount: {
        user: { type: Number, default: 0 },
        groomer: { type: Number, default: 0 }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Indexes for faster queries
chatSchema.index({ participants: 1 });
chatSchema.index({ "lastMessageTime": -1 });
chatSchema.index({ userId: 1, groomerId: 1 });

export const Chat = mongoose.model("Chat", chatSchema);
export const Message = mongoose.model("Message", messageSchema);