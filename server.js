const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const MESSAGES_FILE = path.join(__dirname, 'messages.json');

// Midlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Configure Admin Credentials
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'shayanadmin2026'; // Change this to your desired password

// Helper function to read messages
const readMessages = () => {
    if (!fs.existsSync(MESSAGES_FILE)) {
        return [];
    }
    try {
        const data = fs.readFileSync(MESSAGES_FILE, 'utf8');
        return JSON.parse(data || '[]');
    } catch (err) {
        console.error("Error reading messages file:", err);
        return [];
    }
};

// Helper function to write messages
const writeMessages = (messages) => {
    try {
        fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8');
    } catch (err) {
        console.error("Error writing message to file:", err);
    }
};

// POST endpoint: Client submits a contact form
app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    const newMessage = {
        id: Date.now().toString(),
        name,
        email,
        message,
        timestamp: new Date().toLocaleString()
    };

    const messages = readMessages();
    messages.push(newMessage);
    writeMessages(messages);

    return res.status(201).json({ success: true, message: 'Message submitted successfully!' });
});

// POST endpoint: Admin Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        // Simple token simulation (In production, use JWT or Express-session)
        const mockToken = Buffer.from(`${username}:${password}`).toString('base64');
        return res.json({ success: true, token: mockToken });
    }
    return res.status(401).json({ success: false, error: 'Invalid credentials' });
});

// GET endpoint: Fetch messages (Protected)
app.get('/api/messages', (req, res) => {
    const authHeader = req.headers.authorization;
    const expectedToken = Buffer.from(`${ADMIN_USERNAME}:${ADMIN_PASSWORD}`).toString('base64');

    if (!authHeader || authHeader !== `Bearer ${expectedToken}`) {
        return res.status(403).json({ error: 'Unauthorized access.' });
    }

    const messages = readMessages();
    // Return messages sorted with newest first
    return res.json(messages.reverse());
});

// Catch-all to serve static index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});