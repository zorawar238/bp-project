const loginForm = document.getElementById('loginForm');
const userNameInput = document.getElementById('userName');
const selectionArea = document.getElementById('selectionArea');
const userList = document.getElementById('userList');
const createNewBtn = document.getElementById('createNewBtn');

let currentMatches = [];
let currentName = '';

loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    currentName = userNameInput.value.trim();
    if (!currentName) return;

    try {
        const res = await fetch('user_data.json?t=' + Date.now());
        let users = [];
        if (res.ok) {
            users = await res.json();
            if (!Array.isArray(users)) users = [users];
        }

        const norm = currentName.toLowerCase();
        currentMatches = users.filter(u => u.name && u.name.toLowerCase() === norm);

        displaySelection();
    } catch (err) {
        console.error(err);
        currentMatches = [];
        displaySelection();
    }
});

function displaySelection() {
    loginForm.style.display = 'none';
    selectionArea.style.display = 'block';
    userList.innerHTML = '';

    if (currentMatches.length === 0) {
        userList.innerHTML = '<p style="color: #666; font-size: 14px;">No existing users found with this name.</p>';
    } else {
        currentMatches.forEach(user => {
            const div = document.createElement('div');
            div.style.padding = '10px';
            div.style.border = '1px solid #ccc';
            div.style.borderRadius = '5px';
            div.style.marginBottom = '5px';
            div.style.cursor = 'pointer';
            div.style.background = '#f9f9f9';
            div.style.color = '#333';
            
            const dateStr = user.loginTime ? new Date(user.loginTime).toLocaleString() : 'N/A';
            div.innerHTML = `<strong>${user.name}</strong><br><span style="font-size: 12px; color: #555;">ID: ${user.userId}</span><br><span style="font-size: 11px; color: #888;">Last Login: ${dateStr}</span>`;
            
            div.addEventListener('click', async () => {
                user.loginTime = new Date().toISOString();
                localStorage.setItem('libraryUser', JSON.stringify(user));
                
                try {
                    await fetch('/save-user', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(user)
                    });
                } catch (e) { console.error('Failed to sync login time to server', e); }
                
                window.location.href = 'BP_Exp_1.html';
            });
            div.addEventListener('mouseover', () => div.style.background = '#e9ecef');
            div.addEventListener('mouseout', () => div.style.background = '#f9f9f9');
            userList.appendChild(div);
        });
    }
}

createNewBtn.addEventListener('click', async () => {
    const newUser = { 
        name: currentName,
        userId: `USR-${Math.random().toString(36).substring(2, 9)}`, 
        loginTime: new Date().toISOString() 
    };
    localStorage.setItem('libraryUser', JSON.stringify(newUser));
    
    try {
        await fetch('/save-user', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newUser)
        });
    } catch (e) { console.error('Failed to sync new user to server', e); }
    
    window.location.href = 'BP_Exp_1.html';
});
