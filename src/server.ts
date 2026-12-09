import http from "http";
import app from "./app.js";
import { WebSocket, WebSocketServer } from "ws";
import { ServerMessage } from "./types/servermessage";
import { ClientMessage } from "./types/clientmessage.js";

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

server.listen(9995, () => {
  console.log("Server läuft auf port 9995");
});

let nextId = 1;
const clients = new Map<WebSocket, { id: string; username: string }>();

let textDocument = "This is a sample message";

function send(socket: WebSocket, message: ServerMessage) {
  socket.send(JSON.stringify(message));
}

function broadcast(message: ServerMessage, exclude?: WebSocket) {
  clients.forEach((client, socket) => {
    if (socket !== exclude) {
      socket.send(JSON.stringify(message));
    }
  });
}

wss.on("connection", (ws: WebSocket) => {
  const id = `user${nextId++}`;
  const user = { id, username: id };
  clients.set(ws, user);

  send(ws, { type: "get-document", content: textDocument });

  ws.on("message", (data) => {
    const message = JSON.parse(data.toString()) as ClientMessage;

    switch (message.type) {
      case "update":
        textDocument = message.text;
        broadcast({ type: "get-document", content: textDocument }, ws);
        break;
    }
  });

  ws.on("close", () => {
    clients.delete(ws);
  });
});
