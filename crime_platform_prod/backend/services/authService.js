const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const SECRET_KEY = process.env.SECRET_KEY || "YOUR_SECRET_KEY";
const ALGORITHM = "HS256";
const ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24; // 24 hours

async function verifyPassword(plainPassword, hashedPassword) {
    try {
        return await bcrypt.compare(plainPassword, hashedPassword);
    } catch (e) {
        // Fallback for plaintext comparison if DB hasn't hashed it yet (like in original)
        return plainPassword === hashedPassword;
    }
}

async function getPasswordHash(password) {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
}

function createAccessToken(data, expiresDeltaMinutes = ACCESS_TOKEN_EXPIRE_MINUTES) {
    const toEncode = { ...data };
    const expire = new Date();
    expire.setMinutes(expire.getMinutes() + expiresDeltaMinutes);
    toEncode.exp = Math.floor(expire.getTime() / 1000);
    
    return jwt.sign(toEncode, SECRET_KEY, { algorithm: ALGORITHM });
}

function verifyAccessToken(token) {
    try {
        const decoded = jwt.verify(token, SECRET_KEY, { algorithms: [ALGORITHM] });
        return decoded;
    } catch (e) {
        return null;
    }
}

module.exports = {
    verifyPassword,
    getPasswordHash,
    createAccessToken,
    verifyAccessToken
};
