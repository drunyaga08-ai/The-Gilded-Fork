const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/orders', require('./routes/orders'));
app.use('/api/reservations', require('./routes/reservations'));
app.use('/api/staff', require('./routes/staff'));
app.use('/api/kitchen', require('./routes/kitchen'));
app.use('/api/contact', require('./routes/contact'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/schedule', require('./routes/schedule'));

const pages = ['index', 'menu', 'order', 'reservations', 'about', 'contact'];
pages.forEach(p => {
  const route = p === 'index' ? '/' : '/' + p;
  app.get(route, (_, res) => res.sendFile(path.join(__dirname, 'public', p + '.html')));
});

app.get('/staff/login', (_, res) => res.sendFile(path.join(__dirname, 'public', 'staff', 'login.html')));
app.get('/staff/waiter', (_, res) => res.sendFile(path.join(__dirname, 'public', 'staff', 'waiter.html')));
app.get('/staff/kitchen', (_, res) => res.sendFile(path.join(__dirname, 'public', 'staff', 'kitchen.html')));
app.get('/staff/admin', (_, res) => res.sendFile(path.join(__dirname, 'public', 'staff', 'admin.html')));

app.listen(PORT, () => console.log('Gilded Fork running at http://localhost:' + PORT));