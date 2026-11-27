const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
app.use(express.json());
app.use(express.static(__dirname));

// 3-way User Data Synchronization Paths:
// "User data changes in the 3rd should react in the 4th and 2nd also and vice versa also."
const filePaths = ['user_data.json', '../ex 2/user_data.json', '../ex4/user_data.json'].map(p => path.join(__dirname, p));

// "Just the altered file should be only shown in experiment number 3"
const altPath = path.join(__dirname, 'altered_user_data.json');

// "and the altered count should only be shown in experiment number 4."
const altCountPathEx4 = path.join(__dirname, '../ex4/alter_count.json');

const getDB = (p) => fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8') || '[]') : [];
const saveDB = (paths, d) => (Array.isArray(paths) ? paths : [paths]).forEach(p => fs.writeFileSync(p, JSON.stringify(d, null, 2)));

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'login.html')));

app.post('/save-user', (req, res) => {
    const users = getDB(filePaths[0]);
    const idx = users.findIndex(u => u.userId === req.body.userId);
    idx >= 0 ? (users[idx] = { ...users[idx], ...req.body }) : users.push(req.body);
    saveDB(filePaths, users);
    res.json({ message: 'Success' });
});

app.get('/api/users/:id', (req, res) => {
    const user = getDB(filePaths[0]).find(u => u.userId === req.params.id);
    user ? res.json(user) : res.status(404).json({ error: 'User not found' });
});

app.post('/api/users', (req, res) => {
    const name = req.body.name?.trim();
    if (!name) return res.status(400).json({ error: 'Name is required' });
    
    let users = getDB(filePaths[0]);
    const norm = name.toLowerCase();
    const matching = users.filter(u => typeof u.name === 'string' && u.name.toLowerCase() === norm);
    
    if (matching.length) {
        const latest = matching.reduce((a, b) => new Date(b.loginTime||0) >= new Date(a.loginTime||0) ? b : a);
        const cfg = matching.filter(u => u.cupboardConfig).reduce((a, b) => !a || new Date(b.loginTime||0) >= new Date(a.loginTime||0) ? b : a, null);
        let user = { ...latest, ...(cfg ? { cupboardConfig: cfg.cupboardConfig } : {}), loginTime: new Date().toISOString() };
        users = [...users.filter(u => typeof u.name !== 'string' || u.name.toLowerCase() !== norm), user];
        saveDB(filePaths, users);
        return res.json({ message: 'Logged in', user });
    }
    
    const user = { ...req.body, name, userId: `USR-${require('crypto').randomUUID()}`, loginTime: new Date().toISOString() };
    users.push(user);
    saveDB(filePaths, users);
    res.status(201).json({ message: 'Created', user });
});

app.put('/api/users/:id', (req, res) => {
    const users = getDB(filePaths[0]);
    const idx = users.findIndex(u => u.userId === req.params.id);
    const user = { ...req.body, userId: req.params.id };
    idx >= 0 ? (users[idx] = user) : users.push(user);
    saveDB(filePaths, users);
    res.json({ message: idx >= 0 ? 'Updated' : 'Created on PUT', user });
});

app.delete('/api/users/:id', (req, res) => {
    const { id } = req.params;
    const users = getDB(filePaths[0]), altUsers = getDB(altPath);
    const remUsers = users.filter(u => u.userId !== id), remAlt = altUsers.filter(u => u.userId !== id);
    const delU = remUsers.length !== users.length, delA = remAlt.length !== altUsers.length;
    
    if (!delU && !delA) return res.status(404).json({ error: 'User not found' });
    if (delU) saveDB(filePaths, remUsers);
    if (delA) {
        saveDB(altPath, remAlt);
        if (fs.existsSync(altCountPathEx4)) {
            const remAltCounts = getDB(altCountPathEx4).filter(u => u.userId !== id);
            saveDB(altCountPathEx4, remAltCounts);
        }
    }
    res.json({ message: 'User and saved data deleted', deletedUser: delU, deletedAlteredData: delA });
});

// GET altered data from ex3/altered_user_data.json (does NOT contain alterCount)
app.get('/api/users/:id/altered', (req, res) => {
    const user = getDB(altPath).find(u => u.userId === req.params.id);
    user ? res.json(user) : res.status(404).json({ error: 'Not found' });
});

// POST altered data:
// Saves altered file strictly in ex3 (without alterCount).
// Syncs/increments alteration count in ex4/alter_count.json.
app.post('/api/users/:id/altered', (req, res) => {
    const { alterCount, ...cleanBody } = req.body;
    const users = getDB(altPath);
    const idx = users.findIndex(u => u.userId === req.params.id);
    const user = { ...cleanBody, userId: req.params.id, alteredAt: new Date().toISOString() };
    idx >= 0 ? (users[idx] = user) : users.push(user);
    saveDB(altPath, users);

    // Sync altered count to ex4 ONLY (alter_count.json)
    if (fs.existsSync(path.dirname(altCountPathEx4))) {
        const ex4Counts = getDB(altCountPathEx4);
        const ex4Idx = ex4Counts.findIndex(u => u.userId === req.params.id);
        const prevCount = (ex4Idx >= 0 && typeof ex4Counts[ex4Idx].alterCount === 'number') ? ex4Counts[ex4Idx].alterCount : 0;
        const newCount = prevCount + 1;
        const countRecord = {
            userId: req.params.id,
            name: user.name || (ex4Idx >= 0 ? ex4Counts[ex4Idx].name : 'User'),
            alterCount: newCount,
            lastAltered: user.alteredAt
        };
        ex4Idx >= 0 ? (ex4Counts[ex4Idx] = countRecord) : ex4Counts.push(countRecord);
        saveDB(altCountPathEx4, ex4Counts);
    }
    res.status(201).json({ message: 'Altered configuration saved to ex3/altered_user_data.json', user });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://127.0.0.1:${PORT}`));
