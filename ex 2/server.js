const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware to automatically parse incoming JSON requests
app.use(express.json());

// Serve static files (HTML, CSS, JS) from the current folder
app.use(express.static(__dirname));

// Default route to load the login page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

// 3-way User Data Synchronization Paths:
// "User data changes in the 2nd should reflect in the 3rd and 4th also and vice versa"
const userDataPaths = [
    path.join(__dirname, 'user_data.json'),
    path.join(__dirname, '../ex3/user_data.json'),
    path.join(__dirname, '../ex4/user_data.json')
];

// Function to read, update, and write user data to a specific file
const updateDataInFile = (filePath, incomingData) => {
    let users = [];
    if (fs.existsSync(filePath)) {
        const fileContent = fs.readFileSync(filePath, 'utf8');
        try {
            users = JSON.parse(fileContent);
            if (!Array.isArray(users)) {
                users = [users];
            }
        } catch (e) {
            users = [];
        }
    }
    
    const existingIndex = users.findIndex(u => u.userId === incomingData.userId);
    if (existingIndex >= 0) {
        users[existingIndex] = { ...users[existingIndex], ...incomingData };
    } else {
        users.push(incomingData);
    }
    
    fs.writeFileSync(filePath, JSON.stringify(users, null, 2), 'utf8');
    console.log(`Express: Saved user data to ${filePath}`);
};

// API route to handle saving user data across ex 2, ex3, and ex4
app.post('/save-user', (req, res) => {
    try {
        const incomingData = req.body;
        userDataPaths.forEach(fp => {
            if (fs.existsSync(path.dirname(fp))) {
                updateDataInFile(fp, incomingData);
            }
        });
        
        // Respond with success
        res.status(200).json({ message: 'Success: User data synchronized across ex 2, ex3, and ex4' });
    } catch (err) {
        console.error('Express Error:', err);
        res.status(500).json({ error: 'Failed to write file' });
    }
});

// PUT /api/users/:id (supports REST client sync across ex 2, ex3, ex4)
app.put('/api/users/:id', (req, res) => {
    try {
        const incomingData = { ...req.body, userId: req.params.id };
        userDataPaths.forEach(fp => {
            if (fs.existsSync(path.dirname(fp))) {
                updateDataInFile(fp, incomingData);
            }
        });
        res.status(200).json({ message: 'Success', user: incomingData });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update user' });
    }
});

// GET /api/users/:id
app.get('/api/users/:id', (req, res) => {
    try {
        const filePath = userDataPaths[0];
        const users = fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, 'utf8') || '[]') : [];
        const user = users.find(u => u.userId === req.params.id);
        user ? res.json(user) : res.status(404).json({ error: 'User not found' });
    } catch (e) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`\n========================================`);
    console.log(`Express Server is running!`);
    console.log(`Please open: http://127.0.0.1:${PORT}`);
    console.log(`========================================\n`);
});
