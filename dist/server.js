"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const app_js_1 = __importDefault(require("./app.js"));
const ws_1 = require("ws");
const server = http_1.default.createServer(app_js_1.default);
const wss = new ws_1.WebSocketServer({ server });
server.listen(9995, () => {
    console.log("Server läuft auf port 9995");
});
let nextId = 1;
const clients = new Map();
let textDocument = "This is a sample message";
function send(socket, message) {
    socket.send(JSON.stringify(message));
}
function broadcast(message, exclude) {
    clients.forEach((client, socket) => {
        if (socket !== exclude) {
            socket.send(JSON.stringify(message));
        }
    });
}
wss.on("connection", (ws) => {
    const id = `user${nextId++}`;
    const user = { id, username: id };
    clients.set(ws, user);
    send(ws, { type: "get-document", content: textDocument });
    ws.on("message", (data) => {
        const message = JSON.parse(data.toString());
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
