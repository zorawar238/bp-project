const racksInput = document.getElementById('racksInput');
const shelvesInput = document.getElementById('shelvesInput');
const doorsSelect = document.getElementById('doors');
const cupboard = document.querySelector('.cupboard');
const grid = document.querySelector('.grid');

const detailsContainer = document.getElementById('detailsContainer');
const addDetailBtn = document.getElementById('addDetailBtn');
const editNameInput = document.getElementById('editNameInput');
const alterSection = document.getElementById('alterSection');
const alterCounterNotice = document.getElementById('alterCounterNotice');
const userAlterStats = document.getElementById('userAlterStats');
const userAlterCountHeader = document.getElementById('userAlterCountHeader');
const alterCountNumber = document.getElementById('alterCountNumber');
const altTagNum = document.getElementById('altTagNum');

let detailCount = 0;
const maxDetails = 5;

// Helper to get local user data from localStorage
function getLocalUserData() {
    const data = localStorage.getItem('libraryUser');
    if (data) {
        try { return JSON.parse(data); } catch(e) { console.error("Error parsing user data"); }
    }
    return {};
}

// REST: PUT method to update standard user data across all concerned folders
function updateUserData(userData, successMsg) {
    const updatedJson = JSON.stringify(userData, null, 2);
    localStorage.setItem('libraryUser', updatedJson);

    fetch(`/api/users/${userData.userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: updatedJson
    })
    .then(res => res.json())
    .then(() => {
        alert(successMsg || 'Configuration saved successfully across concerned folders.');
        fetchAndDisplayComparison(userData.userId);
    })
    .catch(err => {
        console.error(err);
        alert('Error updating user data. Make sure the Node.js server (ex4) is running.');
    });
}

// REST: POST method to save altered user data (increments alterCount in ex4 only)
function saveAlteredUserData(userData) {
    fetch(`/api/users/${userData.userId}/altered`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData, null, 2)
    })
    .then(res => res.json())
    .then(result => {
        const count = result.alterCount || 1;
        alert(`Success! Altered changes stored in ex4.\nThis configuration has now been altered ${count} time(s).`);
        updateAlterCountUI(count);
        fetchAndDisplayComparison(userData.userId);
    })
    .catch(err => {
        console.error(err);
        alert('Error saving altered data to server.');
    });
}

// Helper to update alteration counter indicators on the page
function updateAlterCountUI(count) {
    if (count > 0) {
        if (userAlterStats) userAlterStats.style.display = 'inline-block';
        if (userAlterCountHeader) userAlterCountHeader.textContent = count;
        if (alterCountNumber) alterCountNumber.textContent = count;
        if (altTagNum) altTagNum.textContent = count;
        if (alterCounterNotice) {
            alterCounterNotice.textContent = `Current alteration count: ${count} time(s). Submitting changes will increment this counter.`;
        }
    } else {
        if (userAlterStats) userAlterStats.style.display = 'none';
        if (alterCounterNotice) {
            alterCounterNotice.textContent = 'This configuration has not been altered yet. Submitting changes will record alteration #1.';
        }
    }
}

// REST: GET method to fetch and display original vs altered comparison
function fetchAndDisplayComparison(userId) {
    if (!userId) return;
    Promise.all([
        fetch(`/api/users/${userId}`).then(res => res.ok ? res.json() : null).catch(() => null),
        fetch(`/api/users/${userId}/altered`).then(res => res.ok ? res.json() : null).catch(() => null)
    ])
    .then(([originalData, alteredData]) => {
        if (originalData || alteredData) {
            document.getElementById('comparisonSection').style.display = 'block';
            if (originalData) {
                document.getElementById('origContent').textContent = JSON.stringify(originalData, null, 2);
            } else {
                document.getElementById('origContent').textContent = 'No base configuration saved yet.';
            }

            if (alteredData) {
                document.getElementById('altContent').textContent = JSON.stringify(alteredData, null, 2);
                const count = alteredData.alterCount || 1;
                updateAlterCountUI(count);
            } else {
                document.getElementById('altContent').textContent = 'No altered configuration recorded yet.';
                updateAlterCountUI(0);
            }
        }
    })
    .catch(err => console.error("Error fetching comparison data:", err));
}

// Alter button logic
document.getElementById('alterSchemaBtn').addEventListener('click', () => {
    alterSection.style.display = (alterSection.style.display === 'block') ? 'none' : 'block';
    if (alterSection.style.display !== 'block') return;

    const currentUser = getLocalUserData();
    if (!currentUser.userId) return;

    fetch(`/api/users/${currentUser.userId}/altered`)
        .then(response => response.ok ? response.json() : null)
        .then(alteredUser => {
            if (alteredUser) {
                updateAlterCountUI(alteredUser.alterCount || 1);
                if (alteredUser.cupboardConfig) {
                    const config = alteredUser.cupboardConfig;
                    racksInput.value = config.racks ?? '';
                    shelvesInput.value = config.shelves ?? '';
                    doorsSelect.value = config.doors ?? '';
                    editNameInput.value = alteredUser.name || currentUser.name || '';

                    detailsContainer.innerHTML = '';
                    detailCount = 0;
                    for (const [key, value] of Object.entries(config.additionalDetails || {})) {
                        addDetailField(key, value);
                    }
                    updateSimulation();
                }
            } else {
                updateAlterCountUI(0);
                editNameInput.value = currentUser.name || '';
            }
        })
        .catch(error => console.error('Error loading altered configuration:', error));
});

// View Altered Data Button
document.getElementById('viewAlteredBtn').addEventListener('click', () => {
    const currentUser = getLocalUserData();
    if (!currentUser.userId) {
        alert('Please login first.');
        return;
    }
    fetch(`/api/users/${currentUser.userId}/altered`)
        .then(res => res.ok ? res.json() : null)
        .then(alteredData => {
            if (alteredData) {
                fetchAndDisplayComparison(currentUser.userId);
                document.getElementById('comparisonSection').scrollIntoView({ behavior: 'smooth' });
            } else {
                alert(`No altered data recorded for user "${currentUser.name || currentUser.userId}". Click 'Alter' to modify and save an altered configuration.`);
            }
        })
        .catch(err => {
            console.error(err);
            alert('Error fetching altered data.');
        });
});

function addDetailField(key = '', value = '') {
    if (detailCount >= maxDetails) {
        alert('Maximum of 5 additional details allowed.');
        return;
    }
    detailCount++;
    const div = document.createElement('div');
    div.className = 'detail-field';
    div.innerHTML = `
        <input type="text" class="detail-key" placeholder="Detail Name" value="${key}">
        <input type="text" class="detail-value" placeholder="Value" value="${value}">
        <button type="button" class="remove-btn" onclick="this.parentElement.remove(); detailCount--;">X</button>
    `;
    detailsContainer.appendChild(div);
}

addDetailBtn.addEventListener('click', () => addDetailField());

// Initial setup from localStorage and server
const localData = getLocalUserData();
if (localData.name && localData.userId) {
    document.getElementById('displayUserName').textContent = localData.name;
    document.getElementById('displayUserId').textContent = localData.userId;
    document.getElementById('userInfo').style.display = 'flex';
    editNameInput.value = localData.name;
    
    if (localData.cupboardConfig) {
        document.getElementById('updateConfigBtn').textContent = 'Save';
        racksInput.value = localData.cupboardConfig.racks || '';
        shelvesInput.value = localData.cupboardConfig.shelves || '';
        doorsSelect.value = localData.cupboardConfig.doors || '';
    }
    
    // Fetch latest user data from backend API
    fetch(`/api/users/${localData.userId}`)
    .then(res => res.ok ? res.json() : localData)
    .then(userData => {
        localStorage.setItem('libraryUser', JSON.stringify(userData));
        if (userData.cupboardConfig) {
            racksInput.value = userData.cupboardConfig.racks || '';
            shelvesInput.value = userData.cupboardConfig.shelves || '';
            doorsSelect.value = userData.cupboardConfig.doors || '';
            
            if (userData.cupboardConfig.additionalDetails) {
                detailsContainer.innerHTML = '';
                detailCount = 0;
                for (const [k, v] of Object.entries(userData.cupboardConfig.additionalDetails)) {
                    addDetailField(k, v);
                }
            }
            updateSimulation();
        }
    })
    .catch(err => console.error("Error fetching latest user data:", err));

    // Check if there is altered data and display comparison + counter
    fetchAndDisplayComparison(localData.userId);
}

// Simulation Logic
function updateSimulation() {
    let numRacks = parseInt(racksInput.value);
    let numShelves = parseInt(shelvesInput.value);
    const doorType = doorsSelect.value;
    
    if (numRacks > 6) { numRacks = 6; racksInput.value = 6; }
    if (numShelves > 6) { numShelves = 6; shelvesInput.value = 6; }

    if (!isNaN(numRacks) || !isNaN(numShelves)) {
        cupboard.style.display = 'block';
        let r = isNaN(numRacks) ? 1 : numRacks;
        let s = isNaN(numShelves) ? 1 : numShelves;
        let gridHtml = '';
        for (let i = 0; i < s; i++) {
            gridHtml += '<div class="shelf">';
            for (let j = 0; j < r; j++) {
                gridHtml += '<div class="rack"></div>';
            }
            gridHtml += '</div>';
        }
        grid.innerHTML = gridHtml;
    } else {
        cupboard.style.display = 'none';
    }
}

racksInput.addEventListener('input', updateSimulation);
shelvesInput.addEventListener('input', updateSimulation);
doorsSelect.addEventListener('change', updateSimulation);

updateSimulation();

// Save Configuration Logic
document.getElementById('updateConfigBtn').addEventListener('click', function() {
    const numRacks = racksInput.value;
    const numShelves = shelvesInput.value;
    const doorType = doorsSelect.value;
    
    if (!numRacks || !numShelves || !doorType) {
        alert('Please enter the number of racks, shelves, and select a door type before saving.');
        return;
    }

    const originalData = getLocalUserData();
    const alteredData = JSON.parse(JSON.stringify(originalData)); // Deep copy

    const newName = editNameInput.value.trim();
    if (newName && newName !== alteredData.name) {
        alteredData.name = newName;
        document.getElementById('displayUserName').textContent = newName;
    }

    const additionalDetails = {};
    document.querySelectorAll('#detailsContainer > div').forEach(div => {
        const k = div.querySelector('.detail-key').value.trim();
        const v = div.querySelector('.detail-value').value.trim();
        if (k) additionalDetails[k] = v;
    });

    const newConfig = {
        racks: parseInt(numRacks),
        shelves: parseInt(numShelves),
        doors: doorType,
        additionalDetails: additionalDetails,
        savedAt: new Date().toISOString()
    };

    const isAltering = (alterSection.style.display === 'block');

    if (isAltering) {
        alteredData.cupboardConfig = newConfig;
        saveAlteredUserData(alteredData);
    } else {
        originalData.cupboardConfig = newConfig;
        updateUserData(originalData, 'Success! Your layout configuration has been updated across all concerned folders via PUT.');
    }
});

// Delete account logic
document.getElementById('deleteConfigBtn').addEventListener('click', async function() {
    const currentData = getLocalUserData();
    if (!currentData.userId) {
        alert('No signed-in user was found.');
        return;
    }

    try {
        const alteredResponse = await fetch(`/api/users/${currentData.userId}/altered`);
        const hasAlteredData = alteredResponse.ok;
        const confirmation = hasAlteredData
            ? 'Delete this entire user account, including its original configuration and altered data across all concerned folders? This cannot be undone.'
            : 'Delete this entire user account and its saved configuration across all concerned folders? This cannot be undone.';
        if (!confirm(confirmation)) return;

        const deleteResponse = await fetch(`/api/users/${currentData.userId}`, { method: 'DELETE' });
        if (!deleteResponse.ok) {
            const result = await deleteResponse.json();
            throw new Error(result.error || 'Could not delete the user account.');
        }

        localStorage.removeItem('libraryUser');
        alert('User account and saved information deleted across all concerned folders.');
        window.location.href = 'login.html';
    } catch (error) {
        console.error('Error deleting user account:', error);
        alert(error.message || 'Could not delete user account.');
    }
});

// Logout Logic
document.getElementById('logoutBtn').addEventListener('click', function() {
    localStorage.removeItem('libraryUser');
    window.location.href = 'login.html';
});

// Interactive Door Logic
grid.addEventListener('click', function(e) {
    if (doorsSelect.value === 'liftup' && e.target.classList.contains('rack')) {
        e.target.classList.toggle('opened');
    }
});

document.querySelectorAll('.door').forEach(door => {
    door.addEventListener('click', function() {
        this.classList.toggle('opened');
    });
});
