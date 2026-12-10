
const http = require("http");
const WebSocket = require("ws");

const server = http.createServer((req, res) => {
  res.writeHead(200);
  res.end("HOI KID BLOXD CHAT SERVER ONLINE");
});

const wss = new WebSocket.Server({ server });

wss.on("connection", (socket, req) => {
  const url = new URL(req.url, "http://localhost");
  const room = url.searchParams.get("room");

  if (!room || room.length > 50) {
    socket.close();
    return;
  }

  socket.room = room;

  socket.on("message", data => {
    if (data.length > 2000) return;

    let msg;
    try {
      msg = JSON.parse(data.toString());
    } catch {
      return;
    }

    if (typeof msg.text !== "string") return;

    const packet = JSON.stringify({
      name: String(msg.name || "Player").slice(0, 20),
      text: msg.text.slice(0, 300)
    });

    wss.clients.forEach(client => {
      if (
        client.readyState === WebSocket.OPEN &&
        client.room === socket.room
      ) {
        client.send(packet);
      }
    });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => {
  console.log("HOI KID BLOXD SERVER ONLINE:", PORT);
});
