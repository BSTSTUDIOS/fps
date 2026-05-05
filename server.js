const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

let players = {};

io.on("connection", (socket) => {

  players[socket.id] = {
    id: socket.id,
    name: "Player",
    x: 0,
    y: 0,
    z: 0,
    hp: 100
  };

  io.emit("players", players);

  socket.on("move", (data) => {
    if (players[socket.id]) {
      players[socket.id].x = data.x;
      players[socket.id].y = data.y;
      players[socket.id].z = data.z;
    }
    io.emit("players", players);
  });

  socket.on("shoot", (targetId) => {
    if (players[targetId]) {
      players[targetId].hp -= 25;

      io.emit("hit", {
        target: targetId,
        hp: players[targetId].hp
      });

      if (players[targetId].hp <= 0) {
        players[targetId].hp = 100;
        io.emit("respawn", targetId);
      }
    }
  });

  socket.on("disconnect", () => {
    delete players[socket.id];
    io.emit("players", players);
  });

});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("Server running on", PORT);
});
app.get("/", (req, res) => {
  res.send("NEXON.X FPS SERVER IS RUNNING");
});