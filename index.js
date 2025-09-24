// index.js
require('dotenv').config();
const express = require('express');
const path = require('path');

const aqiRouter = require('./routes/aqi');
const greeneryRouter = require('./routes/greenery');
const wasteRouter = require('./routes/waste');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// API routes (prefixed with /api)
app.use('/api', aqiRouter);
app.use('/api', greeneryRouter);
app.use('/api/waste', wasteRouter);

// Main page
app.get('/waste', (req, res) => {
  res.render('index', { city: 'Delhi' });
});

app.get('/', (req, res) => {
  res.render('home' , {city: 'Delhi'});
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
