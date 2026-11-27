// Experiment 4: React JSX Component (App.jsx)
// Unified Library Resource Management System
// Exact same visual layout as Experiment 2 & 3 with React JSX implementation
// Features:
// 1. Full React implementation of Cupboard Layout & Alteration Management in .jsx
// 2. 3-Way User Data Sync across project components (ex4 <=> ex3 <=> ex 2)
// 3. Altered data file is stored exclusively in Experiment 3 (ex3/altered_user_data.json)
// 4. Altered count is tracked and displayed exclusively in Experiment 4 (ex4/alter_count.json)
// 5. Thank-you message displayed upon each update/alteration

const { useState, useEffect } = React;

function App() {
    // Current user state
    const [currentUser, setCurrentUser] = useState(null);
    const [editName, setEditName] = useState('');
    
    // Cupboard configuration state
    const [racks, setRacks] = useState(4);
    const [shelves, setShelves] = useState(3);
    const [doorType, setDoorType] = useState('sliding');
    const [additionalDetails, setAdditionalDetails] = useState([]);
    const [isAltering, setIsAltering] = useState(false);
    
    // Interactive door animation states
    const [leftDoorOpen, setLeftDoorOpen] = useState(false);
    const [rightDoorOpen, setRightDoorOpen] = useState(false);
    const [openedRacks, setOpenedRacks] = useState({});

    // Experiment 4 specific states: Alter count & Thank You message
    const [alterCount, setAlterCount] = useState(0);
    const [thankYouMsg, setThankYouMsg] = useState('');

    // Comparison data states
    const [originalConfig, setOriginalConfig] = useState(null);
    const [alteredConfig, setAlteredConfig] = useState(null);
    const [showComparison, setShowComparison] = useState(false);

    // Initial load: retrieve user from localStorage or API
    useEffect(() => {
        const stored = localStorage.getItem('libraryUser');
        if (stored) {
            try {
                const user = JSON.parse(stored);
                loadUserData(user);
                return;
            } catch (e) {
                console.error("Error parsing user data", e);
            }
        }
        
        // Fallback: fetch default active user (Nishant Kumar) from API
        fetch('/api/users?t=' + Date.now())
            .then(res => res.json())
            .then(users => {
                if (users && users.length > 0) {
                    const u = users.find(x => x.name && x.name.toLowerCase().includes('nishant')) || users[0];
                    loadUserData(u);
                }
            })
            .catch(err => console.error("Error fetching users:", err));
    }, []);

    const loadUserData = (userData) => {
        setCurrentUser(userData);
        setEditName(userData.name || '');
        localStorage.setItem('libraryUser', JSON.stringify(userData));

        if (userData.cupboardConfig) {
            setRacks(userData.cupboardConfig.racks || 4);
            setShelves(userData.cupboardConfig.shelves || 3);
            setDoorType(userData.cupboardConfig.doors || 'sliding');
            if (userData.cupboardConfig.additionalDetails) {
                const detailsArr = Object.entries(userData.cupboardConfig.additionalDetails)
                    .map(([k, v]) => ({ key: k, value: v }));
                setAdditionalDetails(detailsArr);
            }
        }

        // Fetch Alteration Count exclusively for Experiment 4
        if (userData.userId) {
            fetch(`/api/users/${userData.userId}/alter-count?t=` + Date.now())
                .then(res => res.ok ? res.json() : { alterCount: 0 })
                .then(data => {
                    setAlterCount(data.alterCount || 0);
                })
                .catch(err => console.error("Error fetching alter count:", err));

            // Check if altered config exists for comparison
            fetchComparison(userData.userId);
        }
    };

    const fetchComparison = (userId) => {
        Promise.all([
            fetch(`/api/users/${userId}?t=` + Date.now()).then(r => r.ok ? r.json() : null),
            fetch(`/api/users/${userId}/altered?t=` + Date.now()).then(r => r.ok ? r.json() : null)
        ])
        .then(([orig, alt]) => {
            if (orig && alt) {
                setOriginalConfig(orig);
                setAlteredConfig(alt);
                setShowComparison(true);
            }
        })
        .catch(err => console.error("Error fetching comparison:", err));
    };

    const handleToggleAlter = () => {
        if (!isAltering) {
            setIsAltering(true);
            if (currentUser && currentUser.userId) {
                fetch(`/api/users/${currentUser.userId}/altered?t=` + Date.now())
                    .then(r => r.ok ? r.json() : null)
                    .then(alt => {
                        if (alt && alt.cupboardConfig) {
                            setRacks(alt.cupboardConfig.racks ?? racks);
                            setShelves(alt.cupboardConfig.shelves ?? shelves);
                            setDoorType(alt.cupboardConfig.doors ?? doorType);
                            setEditName(alt.name || currentUser.name || '');
                            if (alt.cupboardConfig.additionalDetails) {
                                const arr = Object.entries(alt.cupboardConfig.additionalDetails)
                                    .map(([k, v]) => ({ key: k, value: v }));
                                setAdditionalDetails(arr);
                            }
                        }
                    })
                    .catch(err => console.error("Error loading altered config:", err));
            }
        } else {
            setIsAltering(false);
        }
    };

    const addDetailField = () => {
        if (additionalDetails.length >= 5) {
            alert('Maximum of 5 additional details allowed.');
            return;
        }
        setAdditionalDetails([...additionalDetails, { key: '', value: '' }]);
    };

    const removeDetailField = (idx) => {
        setAdditionalDetails(additionalDetails.filter((_, i) => i !== idx));
    };

    const updateDetailField = (idx, field, val) => {
        const copy = [...additionalDetails];
        copy[idx][field] = val;
        setAdditionalDetails(copy);
    };

    const toggleRack = (key) => {
        if (doorType === 'liftup') {
            setOpenedRacks(prev => ({ ...prev, [key]: !prev[key] }));
        }
    };

    const handleSave = async () => {
        if (!racks || !shelves || !doorType) {
            alert('Please enter the number of racks, shelves, and select a door type before saving.');
            return;
        }

        const detailsObj = {};
        additionalDetails.forEach(d => {
            if (d.key && d.key.trim()) detailsObj[d.key.trim()] = d.value;
        });

        const newConfig = {
            racks: parseInt(racks),
            shelves: parseInt(shelves),
            doors: doorType,
            additionalDetails: detailsObj,
            savedAt: new Date().toISOString()
        };

        const activeName = editName.trim() || (currentUser ? currentUser.name : 'User');
        const activeUserId = currentUser ? currentUser.userId : `USR-${Math.random().toString(36).substring(2, 9)}`;

        if (isAltering) {
            // ALTER MODE:
            // 1. Stores altered record in ex3/altered_user_data.json ONLY
            // 2. Increments & tracks altered count in ex4/alter_count.json ONLY
            const alteredPayload = {
                name: activeName,
                userId: activeUserId,
                loginTime: currentUser ? currentUser.loginTime : new Date().toISOString(),
                cupboardConfig: newConfig
            };

            try {
                const res = await fetch(`/api/users/${activeUserId}/altered`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(alteredPayload)
                });

                if (res.ok) {
                    const data = await res.json();
                    const newCount = data.alterCount || (alterCount + 1);
                    setAlterCount(newCount);
                    const msg = `Thank you for updating, ${activeName}! Your update count is: ${newCount} time(s).`;
                    setThankYouMsg(msg);
                    alert(`Success! Altered changes stored in ex3.\nUpdate count incremented in ex4: ${newCount}`);
                    fetchComparison(activeUserId);
                }
            } catch (err) {
                console.error("Error saving altered data:", err);
                alert('Error saving altered data to server.');
            }
        } else {
            // STANDARD SAVE/UPDATE MODE:
            // Updates user_data.json across ex4, ex3, and ex 2
            const updatedUser = {
                ...(currentUser || {}),
                name: activeName,
                userId: activeUserId,
                loginTime: currentUser ? currentUser.loginTime : new Date().toISOString(),
                cupboardConfig: newConfig
            };

            try {
                const res = await fetch(`/api/users/${activeUserId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updatedUser)
                });

                if (res.ok) {
                    setCurrentUser(updatedUser);
                    localStorage.setItem('libraryUser', JSON.stringify(updatedUser));
                    const msg = `Thank you for updating, ${activeName}! Configuration saved across project components.`;
                    setThankYouMsg(msg);
                    alert('Success! Your layout configuration has been updated via PUT and synced across project components.');
                    fetchComparison(activeUserId);
                }
            } catch (err) {
                console.error("Error updating user data:", err);
                alert('Error updating user data. Make sure the Node.js server is running.');
            }
        }
    };

    const handleDelete = async () => {
        if (!currentUser || !currentUser.userId) {
            alert('No signed-in user was found.');
            return;
        }

        const confirmDelete = confirm('Delete this entire user account, including its original configuration and altered information? This cannot be undone.');
        if (!confirmDelete) return;

        try {
            const res = await fetch(`/api/users/${currentUser.userId}`, { method: 'DELETE' });
            if (res.ok) {
                localStorage.removeItem('libraryUser');
                alert('User account and saved information deleted across project components.');
                window.location.href = 'login.html';
            } else {
                alert('Could not delete user account.');
            }
        } catch (err) {
            console.error("Error deleting user:", err);
            alert('Error deleting user account.');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('libraryUser');
        window.location.href = 'login.html';
    };

    // Render Cupboard Grid
    const numRacks = parseInt(racks) || 1;
    const numShelves = parseInt(shelves) || 1;
    const shelvesList = [];
    for (let s = 0; s < numShelves; s++) {
        const racksList = [];
        for (let r = 0; r < numRacks; r++) {
            const rackKey = `${s}-${r}`;
            const isOpened = !!openedRacks[rackKey];
            racksList.push(
                <div 
                    key={r} 
                    className={`rack ${doorType === 'liftup' && isOpened ? 'opened' : ''}`}
                    onClick={() => toggleRack(rackKey)}
                ></div>
            );
        }
        shelvesList.push(
            <div key={s} className="shelf">
                {racksList}
            </div>
        );
    }

    return (
        <div>
            {/* Unified Project Navigation Bar (Same Link, Same Project) */}
            <div className="project-nav-bar">
                <span className="nav-brand">Library Resource Management System</span>
                <div className="nav-tabs">
                    <a href="/ex2/BP_Exp_1.html" className="nav-tab">Exp 1 &amp; 2 (HTML/JS)</a>
                    <a href="/ex3/BP_Exp_1.html" className="nav-tab">Exp 3 (Express Alter)</a>
                    <a href="/ex4/BP_Exp_1.html" className="nav-tab active">Exp 4 (React JSX &amp; Count)</a>
                </div>
            </div>

            {/* Classic Project Box Container (Identical Layout to Exp 2 & 3) */}
            <div className="box">
                <h1>Library Management System</h1>

                {/* User Welcome & Logout Banner */}
                <div id="userInfo" style={{ display: currentUser ? 'flex' : 'none' }}>
                    <p>
                        <strong>Welcome, <span id="displayUserName">{currentUser ? currentUser.name : ''}</span>!</strong> 
                        &nbsp;(User ID: <span id="displayUserId">{currentUser ? currentUser.userId : ''}</span>)
                    </p>
                    <button id="logoutBtn" onClick={handleLogout}>Logout</button>
                </div>

                {/* Experiment 4 Exclusive Feature: Thank You Message upon update */}
                {thankYouMsg && (
                    <div style={{
                        background: '#d4edda',
                        color: '#155724',
                        padding: '12px 16px',
                        borderRadius: '8px',
                        marginBottom: '18px',
                        border: '1px solid #c3e6cb',
                        textAlign: 'center',
                        fontSize: '14.5px',
                        fontWeight: 'bold',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.04)'
                    }}>
                        {thankYouMsg}
                    </div>
                )}

                {/* Experiment 4 Exclusive Feature: Altered Count Display Badge */}
                <div style={{
                    background: '#eef1f3',
                    border: '1px solid #d0d7de',
                    borderRadius: '6px',
                    padding: '8px 14px',
                    marginBottom: '18px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <span style={{ fontSize: '13px', color: '#444', fontWeight: 'bold' }}>
                        Experiment 4 (React.js Component)
                    </span>
                    <span style={{
                        background: alterCount > 0 ? '#ff9800' : '#0070f3',
                        color: 'white',
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontWeight: 'bold',
                        fontSize: '12px'
                    }}>
                        Altered Count: {alterCount} time(s)
                    </span>
                </div>

                <p><b>Please enter the following :-</b></p>

                <p>1) The no. of racks in the cupboard</p>
                <div className="options">
                    <input 
                        type="number" 
                        id="racksInput" 
                        min="1" 
                        max="6" 
                        placeholder="Enter no. of racks" 
                        className="styled-input"
                        value={racks}
                        onChange={(e) => setRacks(Math.min(6, Math.max(1, parseInt(e.target.value) || '')))}
                    />
                </div>

                <p>2) The no. of shelves in the cupboard</p>
                <div className="options">
                    <input 
                        type="number" 
                        id="shelvesInput" 
                        min="1" 
                        max="6" 
                        placeholder="Enter no. of shelves" 
                        className="styled-input"
                        value={shelves}
                        onChange={(e) => setShelves(Math.min(6, Math.max(1, parseInt(e.target.value) || '')))}
                    />
                </div>

                <p>3) The type of doors to be installed</p>
                <select id="doors" value={doorType} onChange={(e) => setDoorType(e.target.value)}>
                    <option value="">-- select --</option>
                    <option value="liftup">Lift up</option>
                    <option value="sliding">Sliding</option>
                    <option value="openclose">Open / Close</option>
                </select>

                {/* Alter Section (Exact Same Structure as Exp 3) */}
                <div id="alterSection" style={{ display: isAltering ? 'block' : 'none' }}>
                    <p className="alter-title">Alter Mode: Cupboard Layout</p>
                    <p className="alter-title">Alter Mode: Change Name</p>
                    <input 
                        type="text" 
                        id="editNameInput" 
                        placeholder="Enter new name"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                    />
                    
                    <p className="alter-title">Alter Mode: Additional Details (Max 5)</p>
                    <div id="detailsContainer">
                        {additionalDetails.map((detail, idx) => (
                            <div key={idx} className="detail-field">
                                <input 
                                    type="text" 
                                    className="detail-key" 
                                    placeholder="Detail Name" 
                                    value={detail.key} 
                                    onChange={(e) => updateDetailField(idx, 'key', e.target.value)}
                                />
                                <input 
                                    type="text" 
                                    className="detail-value" 
                                    placeholder="Value" 
                                    value={detail.value} 
                                    onChange={(e) => updateDetailField(idx, 'value', e.target.value)}
                                />
                                <button className="remove-btn" type="button" onClick={() => removeDetailField(idx)}>X</button>
                            </div>
                        ))}
                    </div>
                    {additionalDetails.length < 5 && (
                        <button id="addDetailBtn" type="button" onClick={addDetailField}>+ Add Detail</button>
                    )}
                </div>

                <h2>Simulated Projection</h2>
                <div className="stage">
                    <div className="cupboard" style={{ display: (racks || shelves) ? 'block' : 'none' }}>
                        <div className="grid">
                            {shelvesList}
                        </div>
                        {/* Interactive Left and Right Doors */}
                        <div 
                            className={`door left ${leftDoorOpen ? 'opened' : ''}`}
                            onClick={() => setLeftDoorOpen(!leftDoorOpen)}
                        ></div>
                        <div 
                            className={`door right ${rightDoorOpen ? 'opened' : ''}`}
                            onClick={() => setRightDoorOpen(!rightDoorOpen)}
                        ></div>
                    </div>
                    <p>Front view of the cupboard</p>
                </div>

                {/* Standard Action Buttons (Identical Layout to Exp 3) */}
                <div className="action-buttons">
                    <button id="updateConfigBtn" className="action-btn" onClick={handleSave}>Save</button>
                    <button id="alterSchemaBtn" className="action-btn" onClick={handleToggleAlter}>Alter</button>
                    <button id="deleteConfigBtn" className="action-btn" onClick={handleDelete}>Delete</button>
                </div>

                {/* Configuration Comparison Section (Identical Layout to Exp 3) */}
                <div id="comparisonSection" style={{ display: showComparison ? 'block' : 'none', marginTop: 25, padding: 15, background: '#eef1f3', borderRadius: 8, border: '1px solid #ccc' }}>
                    <h3 style={{ textAlign: 'center', marginTop: 0 }}>Configuration Comparison</h3>
                    <div style={{ display: 'flex', gap: 15, textAlign: 'left' }}>
                        <div style={{ flex: 1, padding: 10, background: 'white', borderRadius: 5, border: '1px dashed #aaa' }} id="originalConfigDisplay">
                            <h4 style={{ marginTop: 0, color: '#555' }}>Original State</h4>
                            <pre style={{ fontSize: 13, whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'monospace' }}>
                                {JSON.stringify(originalConfig, null, 2)}
                            </pre>
                        </div>
                        <div style={{ flex: 1, padding: 10, background: '#e6f7ff', borderRadius: 5, border: '1px dashed #73d13d' }} id="alteredConfigDisplay">
                            <h4 style={{ marginTop: 0, color: '#096dd9' }}>Altered State</h4>
                            <pre style={{ fontSize: 13, whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'monospace' }}>
                                {JSON.stringify(alteredConfig, null, 2)}
                            </pre>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

ReactDOM.render(<App />, document.getElementById('root'));
