import { Server } from 'socket.io';
import { Booking } from '../models/booking.model.js';
import { Chat, Message } from '../models/message.model.js';

const joinBookingRooms = async (socket) => {
    try {
        const bookings = await Booking.find({
            $or: [
                { userId: socket.userId },
                { groomerId: socket.userId }
            ],
            status: 'Confirmed',
            chatId: { $exists: true }
        });

        bookings.forEach(booking => {
            socket.join(`booking_${booking._id}`);
            console.log(`User ${socket.userId} joined booking room: ${booking._id}`);
        });
    } catch (error) {
        console.error('Error joining booking rooms:', error);
    }
};

//message handler
const handleSendMessage = async (socket, data) => {
    try {
        const { bookingId, receiverId, content, messageType = 'text', mediaUrl, location, tempId } = data;


        const booking = await Booking.findOne({
            _id: bookingId,
            $or: [
                { userId: socket.userId, groomerId: receiverId },
                { userId: receiverId, groomerId: socket.userId }
            ]
        });

        if (!booking) {
            socket.emit('error', { message: 'Invalid booking or unauthorized' });
            return;
        }


        const message = await Message.create({
            senderId: socket.userId,
            receiverId,
            bookingId,
            messageType,
            content,
            mediaUrl,
            location,
            timestamp: new Date()
        });

        // Update chat
        let chat = await Chat.findOne({ bookingId });

        if (!chat) {
            chat = await Chat.create({
                bookingId,
                userId: booking.userId,
                groomerId: booking.groomerId,
                participants: [booking.userId, booking.groomerId],
                lastMessage: message,
                lastMessageTime: new Date(),
                isActive: true
            });

            booking.chatId = chat._id;
            await booking.save();
        } else {
            chat.lastMessage = message;
            chat.lastMessageTime = new Date();
            chat.updatedAt = new Date();

            if (receiverId === booking.userId.toString()) {
                chat.unreadCount.user += 1;
            } else {
                chat.unreadCount.groomer += 1;
            }

            await chat.save();
        }


        const messageData = {
            _id: message._id,
            senderId: socket.userId,
            receiverId,
            bookingId,
            messageType,
            content,
            mediaUrl,
            location,
            timestamp: message.timestamp,
            read: false,
            delivered: true
        };


        socket.emit('message_sent', {
            ...messageData,
            tempId
        });

        // Emit to receiver
        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit('new_message', messageData);


            io.to(`booking_${bookingId}`).emit('new_message', messageData);
        } else {
            console.log(`Receiver ${receiverId} is offline`);
        }

        // Broadcast to booking room
        io.to(`booking_${bookingId}`).emit('message_broadcast', {
            ...messageData,
            senderSocketId: socket.id
        });

    } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
    }
};

// Handle typing
const handleTyping = async (socket, data) => {
    try {
        const { bookingId, receiverId, isTyping } = data;


        const booking = await Booking.findOne({
            _id: bookingId,
            $or: [
                { userId: socket.userId },
                { groomerId: socket.userId }
            ]
        });

        if (!booking) return;

        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit('typing_indicator', {
                bookingId,
                senderId: socket.userId,
                isTyping
            });
        }

    } catch (error) {
        console.error('Error handling typing:', error);
    }
};

// Handle read 
const handleMarkRead = async (socket, data) => {
    try {
        const { bookingId, messageIds } = data;

        // Update messages as read
        await Message.updateMany(
            {
                _id: { $in: messageIds },
                receiverId: socket.userId
            },
            { $set: { read: true } }
        );

        // Update unread count in chat
        const chat = await Chat.findOne({ bookingId });
        if (chat) {
            if (socket.userId === chat.userId.toString()) {
                chat.unreadCount.user = 0;
            } else {
                chat.unreadCount.groomer = 0;
            }
            await chat.save();
        }

        // Notify sender that messages were read
        const messages = await Message.find({ _id: { $in: messageIds } });
        messages.forEach(async (msg) => {
            const senderSocketId = onlineUsers.get(msg.senderId.toString());
            if (senderSocketId) {
                io.to(senderSocketId).emit('messages_read', {
                    bookingId,
                    messageIds,
                    readerId: socket.userId
                });
            }
        });

    } catch (error) {
        console.error('Error marking as read:', error);
    }
};

// Handle online status
const handleOnlineStatus = (socket, data) => {
    const { isOnline } = data;

    broadcastOnlineStatus(socket.userId, isOnline);
};

const broadcastOnlineStatus = (userId, isOnline) => {
    Chat.find({ participants: userId })
        .then(chats => {
            chats.forEach(chat => {
                const otherParticipant = chat.participants.find(
                    p => p.toString() !== userId
                );

                if (otherParticipant) {
                    const otherSocketId = onlineUsers.get(otherParticipant.toString());
                    if (otherSocketId) {
                        io.to(otherSocketId).emit('user_status_changed', {
                            userId,
                            isOnline,
                            lastSeen: isOnline ? new Date() : new Date()
                        });
                    }
                }
            });
        })
        .catch(error => {
            console.error('Error broadcasting online status:', error);
        });
};

let io;

export function initializeSocket(server) {
    io = new Server(server, {
        cors: { origin: "*", methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"], },
    });


    // Middleware for authentication
    // io.use(async (socket, next) => {
    //     try {
    //         const token = socket.handshake.auth.token;
    //         if (!token) {
    //             return next(new Error('Authentication error'));
    //         }

    //         const decoded = jwt.verify(token, process.env.JWT_SECRET);
    //         const user = await Auth.findById(decoded.userId);

    //         if (!user) {
    //             return next(new Error('User not found'));
    //         }

    //         socket.userId = user._id.toString();
    //         socket.userRole = user.role;
    //         next();
    //     } catch (error) {
    //         next(new Error('Authentication failed'));
    //     }
    // });


    io.on("connection", (socket) => {
        console.log("🔗 Client connected:", socket.id);
        // console.log(`User connected: ${socket.userId} (${socket.userRole})`);

        joinBookingRooms(socket);

        socket.on('send_message', async (data) => {
            await handleSendMessage(socket, data);
        });

        // Handle typing indicator
        socket.on('typing', async (data) => {
            await handleTyping(socket, data);
        });

        // Handle read receipts
        socket.on('mark_read', async (data) => {
            await handleMarkRead(socket, data);
        });

        // Handle online status
        socket.on('set_online_status', (data) => {
            handleOnlineStatus(socket, data);
        });
        // =====================================================
        // socket.on("disconnect", () => {
        //     console.log("❌ Client disconnected:", socket.id);
        // });
        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.userId}`);
            console.log(`User disconnected: ${socket.id}`);
            //   onlineUsers.delete(socket.userId);
            broadcastOnlineStatus(socket.userId, false);
        });
    });
}

export { io };