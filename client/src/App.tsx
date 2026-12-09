import { useEffect, useRef, useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Paper,
  TextField,
  Chip,
  Box,
} from "@mui/material";
import type { ServerMessage } from "./types/servermessage";
import type { ClientMessage } from "./types/clientmessage";

export default function App() {
  const [text, setText] = useState("");
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:9995");
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data) as ServerMessage;

      switch (msg.type) {
        case "get-document":
          setText(msg.content);
          break;
      }
    };

    return () => ws.close();
  }, []);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const newText = e.target.value;
    setText(newText);

    const msg: ClientMessage = { type: "update", text: newText };
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f5f6fa" }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Multi-User-Editor
          </Typography>
          <Chip
            size="small"
            label={connected ? "Verbunden" : "Getrennt"}
            color={connected ? "success" : "error"}
          />
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper sx={{ p: 2 }}>
          <TextField
            multiline
            fullWidth
            minRows={15}
            value={text}
            onChange={handleChange}
            placeholder="Hier tippen ..."
            disabled={!connected}
          />
        </Paper>
        <Typography variant="caption" sx={{ mt: 1, display: "block" }}>
          Änderungen werden in Echtzeit übertragen
        </Typography>
      </Container>
    </Box>
  );
}