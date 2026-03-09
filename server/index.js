const express = require('express');
const cors = require('cors');
const { google } = require('googleapis');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const auth = new google.auth.GoogleAuth({
  keyFile: './credentials.json',
  scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
});

let clients = [];
let cachedTeams = [];

app.get('/api/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  res.write(`data: ${JSON.stringify(cachedTeams)}\n\n`);

  const clientId = Date.now();
  const newClient = { id: clientId, res };
  clients.push(newClient);

  req.on('close', () => {
    clients = clients.filter(client => client.id !== clientId);
  });
});

setInterval(async () => {
  try {
    const client = await auth.getClient();
    const sheets = google.sheets({ version: 'v4', auth: client });
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.SPREADSHEET_ID,
      range: 'Sheet1!A2:C', 
    });

    const rows = response.data.values || [];
    const newTeams = rows.map(row => ({
      name: row[0],
      score: parseInt(row[1]) || 0,
      budget: parseInt(row[2]) || 0
    }));

    if (JSON.stringify(newTeams) !== JSON.stringify(cachedTeams)) {
      cachedTeams = newTeams;
      clients.forEach(client => {
        client.res.write(`data: ${JSON.stringify(cachedTeams)}\n\n`);
      });
    }
  } catch (error) {
    console.error(error.message);
  }
}, 2000);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});