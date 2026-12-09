import express from "express"

const app = express();

app.get("/", (req, res) => {
res.send("Server läuft vollgas")
})

export default app;