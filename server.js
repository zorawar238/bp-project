/**
 * Unified Backend Server for Library Resource Management System
 * 
 * "These are not three different projects. These are one project.
 *  It's just that some component shows in some other folders."
 * 
 * Component Architecture:
 * - /ex2 : Core User & Base Configuration Component (ex 2)
 * - /ex3 : Data Alteration Component (ex3 - altered_user_data.json)
 * - /ex4 : Modern React JSX Component & Alteration Counter (ex4 - BP_Exp_4.jsx, alter_count.json)
 * - /    : Default loads modern React JSX Application (ex4)
 */

const fs = require('fs');
const path = require('path');
const express = fs.existsSync(path.join(__dirname, 'node_modules/express')) 
    ? require('express') 
    : require(path.join(__dirname, 'ex4/node_modules/express'));

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Synchronized User Data paths across the project's components
const userPaths = [
    path.join(__dirname, 'ex4', 'user_data.json'),
    path.join(__dirname, 'ex3', 'user_data.json'),
    path.join(__dirname, 'ex 2', 'user_data.json')
];

// The altered data file component lives strictly in ex3
const altPathEx3 = path.join(__dirname, 'ex3', 'altered_user_data.json');

// The altered count analytics component lives strictly in ex4
const altCountPathEx4 = path.join(__dirname, 'ex4', 'alter_count.json');

const getDB = (filePath) => {
    try {
        return fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, 'utf8') || '[]') : [];
    } catch (e) {
        return [];
    }
};

const saveDB = (paths, data) => {
    (Array.isArray(paths) ? paths : [paths]).forEach(p => {
        try {
            if (fs.existsSync(path.dirname(p))) {
                fs.writeFileSync(p, JSON.stringify(data, null, 2), 'utf8');
            }
        } catch (e) {
            console.error(`Failed to write to ${p}:`, e.message);
        }
    });
};

// ==================== UNIFIED API ROUTES ====================

// GET all users
app.get('/api/users', (req, res) => {
    res.json(getDB(userPaths[0]));
});

// GET user by ID
app.get('/api/users/:id', (req, res) => {
    const user = getDB(userPaths[0]).find(u => u.userId === req.params.id);
    user ? res.json(user) : res.status(404).json({ error: 'User not found' });
});

// Save / update user data across all project components (ex4, ex3, ex 2)
app.post(['/save-user', '/api/users'], (req, res) => {
    let users = getDB(userPaths[0]);
    const { name, userId, cupboardConfig } = req.body;
    
    let targetId = userId;
    let existingIdx = users.findIndex(u => u.userId === targetId);

    if (existingIdx < 0 && name) {
        existingIdx = users.findIndex(u => u.name && u.name.toLowerCase() === name.toLowerCase());
        if (existingIdx >= 0) targetId = users[existingIdx].userId;
    }

    if (existingIdx >= 0) {
        users[existingIdx] = {
            ...users[existingIdx],
            ...req.body,
            userId: targetId,
            loginTime: req.body.loginTime || new Date().toISOString()
        };
    } else {
        targetId = targetId || `USR-${require('crypto').randomUUID()}`;
        users.push({
            ...req.body,
            userId: targetId,
            loginTime: new Date().toISOString()
        });
    }

    saveDB(userPaths, users);
    const updated = users.find(u => u.userId === targetId);
    res.status(200).json({ message: 'User data updated across project components', user: updated });
});

// PUT /api/users/:id
app.put('/api/users/:id', (req, res) => {
    const users = getDB(userPaths[0]);
    const idx = users.findIndex(u => u.userId === req.params.id);
    const updatedUser = { ...req.body, userId: req.params.id };
    if (idx >= 0) users[idx] = updatedUser;
    else users.push(updatedUser);
    saveDB(userPaths, users);
    res.json({ message: 'User updated across project components', user: updatedUser });
});

// DELETE /api/users/:id
app.delete('/api/users/:id', (req, res) => {
    const { id } = req.params;
    const users = getDB(userPaths[0]);
    const filtered = users.filter(u => u.userId !== id);
    saveDB(userPaths, filtered);

    // Clean up from ex3 altered file and ex4 counter
    saveDB(altPathEx3, getDB(altPathEx3).filter(u => u.userId !== id));
    saveDB(altCountPathEx4, getDB(altCountPathEx4).filter(u => u.userId !== id));

    res.json({ message: 'User removed from project', deleted: true });
});

// GET /api/users/:id/alter-count: Altered count ONLY in ex4
app.get('/api/users/:id/alter-count', (req, res) => {
    const counts = getDB(altCountPathEx4);
    const record = counts.find(c => c.userId === req.params.id);
    res.json({
        userId: req.params.id,
        alterCount: record ? (record.alterCount || 0) : 0,
        lastAltered: record ? record.lastAltered : null
    });
});

// GET /api/alter-counts: List all altered counts
app.get('/api/alter-counts', (req, res) => {
    res.json(getDB(altCountPathEx4));
});

// GET /api/users/:id/altered: reads altered config from ex3 and count from ex4
app.get('/api/users/:id/altered', (req, res) => {
    const altRecord = getDB(altPathEx3).find(u => u.userId === req.params.id);
    const countRecord = getDB(altCountPathEx4).find(c => c.userId === req.params.id);
    if (!altRecord && !countRecord) {
        return res.status(404).json({ error: 'No altered record found' });
    }
    res.json({
        ...(altRecord || {}),
        userId: req.params.id,
        alterCount: countRecord ? countRecord.alterCount : 0
    });
});

// POST /api/users/:id/altered:
// "Just the altered file should be only shown in experiment number 3 and the altered count should only be shown in experiment number 4."
app.post('/api/users/:id/altered', (req, res) => {
    const userId = req.params.id;
    const now = new Date().toISOString();

    // 1. Increment altered count in ex4/alter_count.json ONLY
    const counts = getDB(altCountPathEx4);
    const countIdx = counts.findIndex(c => c.userId === userId);
    const currentCount = (countIdx >= 0 && typeof counts[countIdx].alterCount === 'number')
        ? counts[countIdx].alterCount
        : 0;
    const newAlterCount = currentCount + 1;
    const countRecord = {
        userId: userId,
        name: req.body.name || (countIdx >= 0 ? counts[countIdx].name : 'User'),
        alterCount: newAlterCount,
        lastAltered: now
    };
    if (countIdx >= 0) counts[countIdx] = countRecord;
    else counts.push(countRecord);
    saveDB(altCountPathEx4, counts);

    // 2. Save altered config to ex3/altered_user_data.json ONLY (WITHOUT alterCount)
    const { alterCount, ...cleanAlteredData } = req.body;
    const altUsers = getDB(altPathEx3);
    const altIdx = altUsers.findIndex(u => u.userId === userId);
    const altRecord = { ...cleanAlteredData, userId: userId, alteredAt: now };
    if (altIdx >= 0) altUsers[altIdx] = altRecord;
    else altUsers.push(altRecord);
    saveDB(altPathEx3, altUsers);

    res.status(201).json({
        message: 'Altered record stored in ex3; alteration count incremented in ex4',
        alterCount: newAlterCount,
        alteredAt: now,
        user: altRecord
    });
});

// ==================== COMPONENT ROUTING ====================

// Specific component entry points
app.get(['/ex2', '/ex2/'], (req, res) => res.sendFile(path.join(__dirname, 'ex 2/login.html')));
app.get(['/ex3', '/ex3/'], (req, res) => res.sendFile(path.join(__dirname, 'ex3/login.html')));
app.get(['/ex4', '/ex4/'], (req, res) => res.sendFile(path.join(__dirname, 'ex4/index.html')));

// Serve each experiment component statically
app.use('/ex2', express.static(path.join(__dirname, 'ex 2')));
app.use('/ex3', express.static(path.join(__dirname, 'ex3')));
app.use('/ex4', express.static(path.join(__dirname, 'ex4')));

// Default root loads the modern React JSX Component (ex4)
app.use('/', express.static(path.join(__dirname, 'ex4')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'ex4/index.html')));

app.listen(PORT, () => {
    console.log(`\n================================================================`);
    console.log(`  Library Resource Management System - Unified Project Server`);
    console.log(`================================================================`);
    console.log(`  Live URL               : http://127.0.0.1:${PORT}`);
    console.log(`  React JSX Component    : http://127.0.0.1:${PORT}/`);
    console.log(`  Experiment 3 Component : http://127.0.0.1:${PORT}/ex3/`);
    console.log(`  Experiment 2 Component : http://127.0.0.1:${PORT}/ex2/`);
    console.log(`================================================================\n`);
});
