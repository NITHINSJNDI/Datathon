const express = require('express');
const path = require('path');
const app = express();

app.use('/app', express.static(path.join(__dirname, 'frontend/build')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/build/index.html'));
});

app.listen(3001, () => {
  console.log('Serving on http://localhost:3001/app/');
});
