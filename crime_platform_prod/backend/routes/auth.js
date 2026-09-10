const express = require('express');
const router = express.Router();
const authService = require('../services/authService');
const database = require('../services/database');

router.post('/login', (req, res) => {
    const { username, password } = req.body;

    const db = database.getDbConnection();
    db.get("SELECT * FROM users WHERE username = ?", [username], async (err, user) => {
        if (err) {
            db.close();
            return res.status(500).json({ detail: "Database error" });
        }
        
        if (!user) {
            db.close();
            return res.status(401).json({ detail: "Incorrect username or password" });
        }
        
        const isMatch = await authService.verifyPassword(password, user.hashed_password);
        db.close();
        
        if (!isMatch) {
            return res.status(401).json({ detail: "Incorrect username or password" });
        }
        
        const accessToken = authService.createAccessToken({ sub: user.username, role: user.role });
        return res.json({ access_token: accessToken, token_type: "bearer" });
    });
});

module.exports = router;
