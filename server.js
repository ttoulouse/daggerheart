const fs = require('fs');
const path = require('path');
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'characters.json');

app.use(express.json());
app.use(express.static(__dirname));

function readCharacters() {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const data = fs.readFileSync(DATA_FILE, 'utf8');
  if (!data) return [];
  return JSON.parse(data);
}

function writeCharacters(chars) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(chars, null, 2));
}

app.get('/characters', (req, res) => {
  res.json(readCharacters());
});

app.get('/characters/:id', (req, res) => {
  const chars = readCharacters();
  const character = chars.find((c) => c.id === req.params.id);
  if (character) {
    res.json(character);
  } else {
    res.status(404).send('Not found');
  }
});

app.post('/characters', (req, res) => {
  const chars = readCharacters();
  const incoming = req.body;
  if (!incoming.id) {
    incoming.id = Date.now().toString();
    chars.push(incoming);
  } else {
    const idx = chars.findIndex((c) => c.id === incoming.id);
    if (idx >= 0) {
      chars[idx] = incoming;
    } else {
      chars.push(incoming);
    }
  }
  writeCharacters(chars);
  res.json({ id: incoming.id });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
