module.exports = function setupVideoSignaling(io) {
  const rooms = new Map(); // roomId -> Set of socket IDs

  io.on('connection', (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    // Join a video room
    socket.on('join-room', ({ roomId, userName, role }) => {
      socket.join(roomId);
      if (!rooms.has(roomId)) rooms.set(roomId, new Set());
      rooms.get(roomId).add(socket.id);

      // Notify others in the room
      socket.to(roomId).emit('user-joined', {
        socketId: socket.id,
        userName: userName || 'User',
        role: role || 'patient'
      });

      // Tell this user how many others are in the room
      const roomSize = rooms.get(roomId).size;
      socket.emit('room-info', { roomId, participantCount: roomSize });
      console.log(`[Socket] ${socket.id} joined room ${roomId} (${roomSize} participants)`);
    });

    // WebRTC signaling: offer
    socket.on('offer', ({ roomId, offer, targetId }) => {
      const target = targetId ? socket.to(targetId) : socket.to(roomId);
      target.emit('offer', { offer, from: socket.id });
    });

    // WebRTC signaling: answer
    socket.on('answer', ({ roomId, answer, targetId }) => {
      const target = targetId ? socket.to(targetId) : socket.to(roomId);
      target.emit('answer', { answer, from: socket.id });
    });

    // WebRTC signaling: ICE candidates
    socket.on('ice-candidate', ({ roomId, candidate, targetId }) => {
      const target = targetId ? socket.to(targetId) : socket.to(roomId);
      target.emit('ice-candidate', { candidate, from: socket.id });
    });

    // In-call text chat
    socket.on('chat-message', ({ roomId, message, userName }) => {
      socket.to(roomId).emit('chat-message', {
        message, userName, timestamp: new Date().toISOString(), from: socket.id
      });
    });

    // Media state changes (mute/cam toggle)
    socket.on('media-state', ({ roomId, audio, video }) => {
      socket.to(roomId).emit('peer-media-state', { audio, video, from: socket.id });
    });

    // Leave room
    socket.on('leave-room', ({ roomId }) => {
      handleLeave(socket, roomId);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      rooms.forEach((participants, roomId) => {
        if (participants.has(socket.id)) {
          handleLeave(socket, roomId);
        }
      });
      console.log(`[Socket] Disconnected: ${socket.id}`);
    });
  });

  function handleLeave(socket, roomId) {
    socket.leave(roomId);
    if (rooms.has(roomId)) {
      rooms.get(roomId).delete(socket.id);
      if (rooms.get(roomId).size === 0) rooms.delete(roomId);
    }
    socket.to(roomId).emit('user-left', { socketId: socket.id });
  }
};
