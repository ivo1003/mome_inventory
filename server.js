const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json());
app.use(express.static(__dirname));

function ensureDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    const initialData = {
      items: [],
      rooms: [
        { id: 'room-living', name: 'Living Room' },
        { id: 'room-kitchen', name: 'Kitchen' },
        { id: 'room-bedroom', name: 'Bedroom' },
        { id: 'room-bathroom', name: 'Bathroom' },
        { id: 'room-dining', name: 'Dining Room' },
        { id: 'room-office', name: 'Office' },
        { id: 'room-garage', name: 'Garage' },
        { id: 'room-basement', name: 'Basement' },
        { id: 'room-attic', name: 'Attic' },
        { id: 'room-other', name: 'Other' }
      ],
      categories: [
        { id: 'cat-electronics', name: 'Electronics' },
        { id: 'cat-furniture', name: 'Furniture' },
        { id: 'cat-kitchen', name: 'Kitchen' },
        { id: 'cat-bedroom', name: 'Bedroom' },
        { id: 'cat-bathroom', name: 'Bathroom' },
        { id: 'cat-clothing', name: 'Clothing' },
        { id: 'cat-books', name: 'Books' },
        { id: 'cat-tools', name: 'Tools' },
        { id: 'cat-other', name: 'Other' }
      ]
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), 'utf8');
  }
}

function loadData() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function generateId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

app.get('/api/data', (req, res) => {
  res.json(loadData());
});

app.get('/api/items', (req, res) => {
  const data = loadData();
  res.json(data.items);
});

app.post('/api/items', (req, res) => {
  const data = loadData();
  const item = {
    id: generateId('item'),
    name: req.body.name || '',
    room: req.body.room || '',
    category: req.body.category || '',
    quantity: req.body.quantity || 0,
    notes: req.body.notes || ''
  };
  data.items.push(item);
  saveData(data);
  res.json(item);
});

app.put('/api/items/:id', (req, res) => {
  const data = loadData();
  const index = data.items.findIndex(item => item.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Item not found' });
  data.items[index] = {
    ...data.items[index],
    name: req.body.name || '',
    room: req.body.room || '',
    category: req.body.category || '',
    quantity: req.body.quantity || 0,
    notes: req.body.notes || ''
  };
  saveData(data);
  res.json(data.items[index]);
});

app.delete('/api/items/:id', (req, res) => {
  const data = loadData();
  data.items = data.items.filter(item => item.id !== req.params.id);
  saveData(data);
  res.json({ success: true });
});

app.get('/api/rooms', (req, res) => {
  const data = loadData();
  res.json(data.rooms);
});

app.post('/api/rooms', (req, res) => {
  const data = loadData();
  const name = (req.body.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Room name is required' });
  if (data.rooms.some(room => room.name.toLowerCase() === name.toLowerCase())) {
    return res.status(400).json({ error: 'Room already exists' });
  }
  const room = { id: generateId('room'), name };
  data.rooms.push(room);
  saveData(data);
  res.json(room);
});

app.put('/api/rooms/:id', (req, res) => {
  const data = loadData();
  const index = data.rooms.findIndex(room => room.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Room not found' });
  const name = (req.body.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Room name is required' });
  if (data.rooms.some((room, idx) => idx !== index && room.name.toLowerCase() === name.toLowerCase())) {
    return res.status(400).json({ error: 'Room already exists' });
  }
  data.rooms[index].name = name;
  saveData(data);
  res.json(data.rooms[index]);
});

app.delete('/api/rooms/:id', (req, res) => {
  const data = loadData();
  data.rooms = data.rooms.filter(room => room.id !== req.params.id);
  saveData(data);
  res.json({ success: true });
});

app.get('/api/categories', (req, res) => {
  const data = loadData();
  res.json(data.categories);
});

app.post('/api/categories', (req, res) => {
  const data = loadData();
  const name = (req.body.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Category name is required' });
  if (data.categories.some(category => category.name.toLowerCase() === name.toLowerCase())) {
    return res.status(400).json({ error: 'Category already exists' });
  }
  const category = { id: generateId('category'), name };
  data.categories.push(category);
  saveData(data);
  res.json(category);
});

app.put('/api/categories/:id', (req, res) => {
  const data = loadData();
  const index = data.categories.findIndex(category => category.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Category not found' });
  const name = (req.body.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Category name is required' });
  if (data.categories.some((category, idx) => idx !== index && category.name.toLowerCase() === name.toLowerCase())) {
    return res.status(400).json({ error: 'Category already exists' });
  }
  data.categories[index].name = name;
  saveData(data);
  res.json(data.categories[index]);
});

app.delete('/api/categories/:id', (req, res) => {
  const data = loadData();
  data.categories = data.categories.filter(category => category.id !== req.params.id);
  saveData(data);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server started at http://localhost:${PORT}`);
});
