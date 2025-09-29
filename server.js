// C:\Users\Rafae\Documents\Apps\server.js
const express = require('express');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// --- API remota sencilla ---
app.get('/api/items', (_req, res) => {
  res.json([
    { id: 1, titulo: 'Tarea pendiente' },
    { id: 2, titulo: 'Foco descompuesto' },
  ]);
});

// --- Vista SSR súper simple ---
app.get('/ssr', (_req, res) => {
  const now = new Date().toLocaleString();
  res.send(`
    <!doctype html>
    <html><head><meta charset="utf-8"><title>SSR</title></head>
    <body>
      <h1>Vista SSR</h1>
      <p>Generada en el servidor: ${now}</p>
    </body></html>
  `);
});

// --- Servir el build de React SOLO si existe (producción) ---
const distPath = path.join(__dirname, 'client', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  // Fallback SPA para TODO lo que NO sea /api/* ni /ssr
  app.get(/^\/(?!api\/|ssr$).*/, (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

const PORT = process.env.PORT || 5174;
app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
