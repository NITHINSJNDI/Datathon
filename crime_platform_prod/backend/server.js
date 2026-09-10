const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.redirect('/api/v1/docs'); // Mock redirect similar to python
});

const apiRouter = express.Router();

apiRouter.get('/docs', (req, res) => {
    res.json({ message: "API Documentation would be here." });
});

const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
const casesRoutes = require('./routes/cases');
const analyticsRoutes = require('./routes/analytics');

apiRouter.use('/auth', authRoutes);
apiRouter.use('/chat', chatRoutes);
apiRouter.use('/cases', casesRoutes);
apiRouter.use('/analytics', analyticsRoutes);

app.use('/api/v1', apiRouter);

const PORT = process.env.X_ZOHO_CATALYST_LISTEN_PORT || process.env.PORT || 8000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Node.js server listening on port ${PORT}`);
});
