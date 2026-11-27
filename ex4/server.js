const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

// 3-way User Data Synchronization Paths (ex4 <=> ex3 <=> ex 2)
// "Also the changes in user data in the 4th should reflect in the 3rd and 2nd also.
// User data changes in the 3rd should react in the 4th and 2nd also and vice versa also."
const userDataPaths = [
    path.join(__dirname, 'user_data.json'),
    path.join(__dirname, '../ex3/user_data.json'),
    path.join(__dirname, '../ex 2/user_data.json')
];

// "Just the altered file should be only shown in experiment number 3"
const altPathEx3 = path.join(__dirname, '../ex3/altered_user_data.json');

// "and the altered count should only be shown in experiment number 4."
const altCountPathEx4 = path.join(__dirname, 'alter_count.json');

const getDB = (p) => {
    try {
        return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8') || '[]') : [];
    } catch (e) {
        return [];
    }
};

const saveDB = (paths, d) => {
    (Array.isArray(paths) ? paths : [paths]).forEach(p => {
        try {
            fs.writeFileSync(p, JSON.stringify(d, null, 2), 'utf8');
        } catch (e) {
            console.error(`Failed to write to ${p}:`, e.message);
        }
    });
};

// Root route serves the React JSX index.html
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

// Save / update user in user_data.json across ALL concerned folders (ex4, ex3, ex 2)
app.post('/save-user', (req, res) => {
    const users = getDB(userDataPaths[0]);
    const idx = users.findIndex(u => u.userId === req.body.userId);
    if (idx >= 0) {
        users[idx] = { ...users[idx], ...req.body };
    } else {
        users.push(req.body);
    }
    saveDB(userDataPaths, users);
    res.json({ message: 'Success: User data synchronized across ex4, ex3, and ex 2', user: req.body });
});

// GET all users (from synchronized user_data.json)
app.get('/api/users', (req, res) => {
    res.json(getDB(userDataPaths[0]));
});

// GET user by ID
app.get('/api/users/:id', (req, res) => {
    const user = getDB(userDataPaths[0]).find(u => u.userId === req.params.id);
    user ? res.json(user) : res.status(404).json({ error: 'User not found' });
});

// POST /api/users (login / create user, syncs across ex4, ex3, ex 2)
app.post('/api/users', (req, res) => {
    const name = req.body.name?.trim();
    if (!name) return res.status(400).json({ error: 'Name is required' });
    
    let users = getDB(userDataPaths[0]);
    const norm = name.toLowerCase();
    const matching = users.filter(u => typeof u.name === 'string' && u.name.toLowerCase() === norm);
    
    if (matching.length) {
        const latest = matching.reduce((a, b) => new Date(b.loginTime||0) >= new Date(a.loginTime||0) ? b : a);
        const cfg = matching.filter(u => u.cupboardConfig).reduce((a, b) => !a || new Date(b.loginTime||0) >= new Date(a.loginTime||0) ? b : a, null);
        let user = { ...latest, ...(cfg ? { cupboardConfig: cfg.cupboardConfig } : {}), loginTime: new Date().toISOString() };
        users = [...users.filter(u => typeof u.name !== 'string' || u.name.toLowerCase() !== norm), user];
        saveDB(userDataPaths, users);
        return res.json({ message: 'Logged in', user });
    }
    
    const user = { ...req.body, name, userId: `USR-${require('crypto').randomUUID()}`, loginTime: new Date().toISOString() };
    users.push(user);
    saveDB(userDataPaths, users);
    res.status(201).json({ message: 'Created', user });
});

// PUT /api/users/:id (syncs updated user data across ex4, ex3, ex 2)
app.put('/api/users/:id', (req, res) => {
    const users = getDB(userDataPaths[0]);
    const idx = users.findIndex(u => u.userId === req.params.id);
    const user = { ...req.body, userId: req.params.id };
    idx >= 0 ? (users[idx] = user) : users.push(user);
    saveDB(userDataPaths, users);
    res.json({ message: idx >= 0 ? 'Updated' : 'Created on PUT', user });
});

// DELETE /api/users/:id (syncs deletion across ex4, ex3, ex 2)
app.delete('/api/users/:id', (req, res) => {
    const { id } = req.params;
    const users = getDB(userDataPaths[0]);
    const remUsers = users.filter(u => u.userId !== id);
    const delU = remUsers.length !== users.length;
    if (delU) saveDB(userDataPaths, remUsers);

    // Clean up from ex3 altered data & ex4 alteration counts
    const altUsersEx3 = getDB(altPathEx3).filter(u => u.userId !== id);
    saveDB(altPathEx3, altUsersEx3);
    const countsEx4 = getDB(altCountPathEx4).filter(u => u.userId !== id);
    saveDB(altCountPathEx4, countsEx4);

    res.json({ message: 'User deleted across all concerned folders', deletedUser: delU });
});

// GET /api/users/:id/alter-count: ONLY in ex4
app.get('/api/users/:id/alter-count', (req, res) => {
    const counts = getDB(altCountPathEx4);
    const record = counts.find(c => c.userId === req.params.id);
    res.json({
        userId: req.params.id,
        alterCount: record ? (record.alterCount || 0) : 0,
        lastAltered: record ? record.lastAltered : null
    });
});

// GET all alteration counts (ex4 only)
app.get('/api/alter-counts', (req, res) => {
    res.json(getDB(altCountPathEx4));
});

// GET altered configuration:
// Reads the altered config from ex3/altered_user_data.json and attaches alterCount from ex4/alter_count.json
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
    const updatedCountRecord = {
        userId: userId,
        name: req.body.name || (countIdx >= 0 ? counts[countIdx].name : 'User'),
        alterCount: newAlterCount,
        lastAltered: now
    };
    if (countIdx >= 0) {
        counts[countIdx] = updatedCountRecord;
    } else {
        counts.push(updatedCountRecord);
    }
    saveDB(altCountPathEx4, counts);

    // 2. Save altered data to ex3/altered_user_data.json ONLY (WITHOUT alterCount!)
    const { alterCount, ...cleanAlteredData } = req.body;
    const ex3Record = {
        ...cleanAlteredData,
        userId: userId,
        alteredAt: now
    };
    const ex3Users = getDB(altPathEx3);
    const ex3Idx = ex3Users.findIndex(u => u.userId === userId);
    if (ex3Idx >= 0) {
        ex3Users[ex3Idx] = ex3Record;
    } else {
        ex3Users.push(ex3Record);
    }
    saveDB(altPathEx3, ex3Users);

    res.status(201).json({
        message: `Altered configuration saved to ex3/altered_user_data.json. Alteration count incremented in ex4 to: ${newAlterCount}`,
        alterCount: newAlterCount,
        alteredAt: now,
        user: ex3Record
    });
});

app.listen(PORT, () => console.log(`Ex4 React Server running on http://127.0.0.1:${PORT}`));
