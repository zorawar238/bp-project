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
        const [usersRes, altRes] = await Promise.all([
            fetch('user_data.json?t=' + Date.now()).catch(() => null),
            fetch('altered_user_data.json?t=' + Date.now()).catch(() => null)
        ]);
        let users = [];
        if (usersRes && usersRes.ok) {
            users = await usersRes.json();
            if (!Array.isArray(users)) users = [users];
        }
        let altUsers = [];
        if (altRes && altRes.ok) {
            altUsers = await altRes.json();
            if (!Array.isArray(altUsers)) altUsers = [altUsers];
        }

        const norm = currentName.toLowerCase();
        currentMatches = users
            .filter(u => u.name && u.name.toLowerCase() === norm)
            .map(u => {
                const alt = altUsers.find(a => a.userId === u.userId);
                return { ...u, alterCount: alt ? (alt.alterCount || 1) : 0 };
            });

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
            const alterBadge = user.alterCount > 0 
                ? `<br><span style="display:inline-block; margin-top: 4px; font-size: 11px; background: #fff3cd; color: #856404; padding: 2px 6px; border-radius: 4px; font-weight: bold;">Times Altered: ${user.alterCount}</span>` 
                : '';
            div.innerHTML = `<strong>${user.name}</strong><br><span style="font-size: 12px; color: #555;">ID: ${user.userId}</span><br><span style="font-size: 11px; color: #888;">Last Login: ${dateStr}</span>${alterBadge}`;
            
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
