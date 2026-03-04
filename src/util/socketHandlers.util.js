const registerSocketHandlers = (socket, io) => {
  socket.on("join_room", (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room ${roomId}`);
  });

  socket.on("send_message", ({ roomId, message }) => {

    io.to(roomId).emit("receive_message", {
      sender: socket.id,
      message,
      time: new Date(),
    });
  });

  socket.on("disconnect", () => {
    console.log(` User Disconnected: ${socket.id}`);
  });
};

export default registerSocketHandlers;
 