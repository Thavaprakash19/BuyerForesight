const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.json());

const DATA_FILE = path.join(__dirname, 'users.json');

// Helper to read users
const getUsers = () => {
  if (!fs.existsSync(DATA_FILE)) return [];
  const data = fs.readFileSync(DATA_FILE);
  return JSON.parse(data);
};

// Helper to save users
const saveUsers = (users) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
};

// GET /users (search + sort)
app.get('/users', (req, res) => {
  let users = getUsers();

  const { search, sort, order } = req.query;

  if (search) {
    users = users.filter(user =>
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
    );
  }

  if (sort) {
    users.sort((a, b) => {
      if (order === 'desc') return b[sort].localeCompare(a[sort]);
      return a[sort].localeCompare(b[sort]);
    });
  }

  res.json(users);
});

// GET
app.get('/users/:id', (req, res) => {
  const users = getUsers();
  const user = users.find(u => u.id === req.params.id);

  if (!user) return res.status(404).json({ message: 'User not found' });

  res.json(user);
});

// POST
app.post('/users', (req, res) => {
  const users = getUsers();

  const newUser = {
    id: Date.now().toString(),
    name: req.body.name,
    email: req.body.email
  };

  users.push(newUser);
  saveUsers(users);

  res.status(201).json(newUser);
});

// PUT
app.put('/users/:id', (req, res) => {
  let users = getUsers();
  const index = users.findIndex(u => u.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: 'User not found' });
  }

  users[index] = {
    ...users[index],
    name: req.body.name || users[index].name,
    email: req.body.email || users[index].email
  };

  saveUsers(users);
  res.json(users[index]);
});

// DELETE
app.delete('/users/:id', (req, res) => {
  let users = getUsers();
  const newUsers = users.filter(u => u.id !== req.params.id);

  if (users.length === newUsers.length) {
    return res.status(404).json({ message: 'User not found' });
  }

  saveUsers(newUsers);
  res.json({ message: 'User deleted successfully' });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
