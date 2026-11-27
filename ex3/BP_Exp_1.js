const racksInput = document.getElementById('racksInput');
const shelvesInput = document.getElementById('shelvesInput');
const doorsSelect = document.getElementById('doors');
const cupboard = document.querySelector('.cupboard');
const grid = document.querySelector('.grid');

const detailsContainer = document.getElementById('detailsContainer');
const addDetailBtn = document.getElementById('addDetailBtn');
const editNameInput = document.getElementById('editNameInput');
const alterSection = document.getElementById('alterSection');
let detailCount = 0;
const maxDetails = 5;

// Helper to get local user data
function getLocalUserData() {
    const data = localStorage.getItem('libraryUser');
    if (data) {
        try { return JSON.parse(data); } catch(e) { console.error("Error parsing user data"); }
    }
    return {};
}

// REST: PUT method to update user data (Original)
function updateUserData(userData, successMsg) {
    const updatedJson = JSON.stringify(userData, null, 2);
    localStorage.setItem('libraryUser', updatedJson);

    fetch(`/api/users/${userData.userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: updatedJson
    })
    .then(res => res.json())
    .then(() => alert(successMsg))
    .catch(err => {
        console.error(err);
        alert('Error updating user data. Make sure the Node.js server is running.');
    });
}

// REST: POST method to save altered user data to a new file
function saveAlteredUserData(userData, successMsg) {
    fetch(`/api/users/${userData.userId}/altered`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData, null, 2)
    })
    .then(res => res.json())
    .then(() => {
        alert(successMsg);
        fetchAndDisplayComparison(userData.userId); // Show comparison after altering
    })
    .catch(err => {
        console.error(err);
        alert('Error saving altered data.');
    });
}

// REST: GET method to fetch and display original vs altered comparison
function fetchAndDisplayComparison(userId) {
    Promise.all([
        fetch(`/api/users/${userId}`).then(res => res.ok ? res.json() : null),
        fetch(`/api/users/${userId}/altered`).then(res => res.ok ? res.json() : null)
    ])
    .then(([originalData, alteredData]) => {
        if (originalData && alteredData) {
            document.getElementById('comparisonSection').style.display = 'block';
            document.getElementById('origContent').textContent = JSON.stringify(originalData, null, 2);
            document.getElementById('altContent').textContent = JSON.stringify(alteredData, null, 2);
        }
    })
    .catch(err => console.error("Error fetching comparison data:", err));
}

document.getElementById('alterSchemaBtn').addEventListener('click', () => {
    if (alterSection.style.display === 'block') return;
    alterSection.style.display = 'block';

    const currentUser = getLocalUserData();
    if (!currentUser.userId) return;

    fetch(`/api/users/${currentUser.userId}/altered`)
        .then(response => response.ok ? response.json() : null)
        .then(alteredUser => {
            if (!alteredUser || !alteredUser.cupboardConfig) return;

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
        })
        .catch(error => console.error('Error loading altered configuration:', error));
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
        <button class="remove-btn" onclick="this.parentElement.remove(); detailCount--;">X</button>
    `;
    detailsContainer.appendChild(div);
}

addDetailBtn.addEventListener('click', () => addDetailField());

// REST: GET method to fetch latest config on load
const localData = getLocalUserData();
if (localData.name && localData.userId) {
    document.getElementById('displayUserName').textContent = localData.name;
    document.getElementById('displayUserId').textContent = localData.userId;
    document.getElementById('userInfo').style.display = 'flex';
    editNameInput.value = localData.name;
    
    if (localData.cupboardConfig) {
        document.getElementById('updateConfigBtn').textContent = 'Update';
        racksInput.value = localData.cupboardConfig.racks || '';
        shelvesInput.value = localData.cupboardConfig.shelves || '';
        doorsSelect.value = localData.cupboardConfig.doors || '';
    }
    
    // Fetch latest user data from backend API
    fetch(`/api/users/${localData.userId}`)
    .then(res => res.ok ? res.json() : localData)
    .then(userData => {
        // Keep localStorage synced
        localStorage.setItem('libraryUser', JSON.stringify(userData));
        
        // Pre-fill inputs if config exists
        if (userData.cupboardConfig) {
            document.getElementById('updateConfigBtn').textContent = 'Update';
            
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

    // Also check if there's altered data to compare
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
        saveAlteredUserData(alteredData, 'Success! Altered changes stored in ex3.');
    } else {
        originalData.cupboardConfig = newConfig;
        updateUserData(originalData, 'Success! Your layout configuration has been updated via PUT.');
    }
});

// Delete the full account after confirming whether altered data should be removed.
document.getElementById('deleteConfigBtn').addEventListener('click', async function() {
    const currentData = getLocalUserData();
    if (!currentData.userId) {
        alert('No signed-in user was found.');
        return;
    }

    try {
        const alteredResponse = await fetch(`/api/users/${currentData.userId}/altered`);
        if (!alteredResponse.ok && alteredResponse.status !== 404) {
            throw new Error('Could not check for altered information.');
        }

        const hasAlteredData = alteredResponse.ok;
        const confirmation = hasAlteredData
            ? 'Delete this entire user account, including its original configuration and altered information? This cannot be undone.'
            : 'Delete this entire user account and its saved configuration? This cannot be undone.';
        if (!confirm(confirmation)) return;

        const deleteResponse = await fetch(`/api/users/${currentData.userId}`, { method: 'DELETE' });
        if (!deleteResponse.ok) {
            const result = await deleteResponse.json();
            throw new Error(result.error || 'Could not delete the user account.');
        }

        localStorage.removeItem('libraryUser');
        alert('User account and saved information deleted.');
        window.location.href = 'login.html';
    } catch (error) {
        console.error('Error deleting user account:', error);
        alert(error.message || 'Could not delete the user account. Make sure the Node.js server is running.');
    }
});

// Logout Logic
document.getElementById('logoutBtn').addEventListener('click', function() {
    localStorage.removeItem('libraryUser');
    window.location.href = 'login.html';
});

// Restored Interactive Door Logic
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
