const fs = require('fs');
const path = require('path');

// "Just the altered file should be only shown in experiment number 3 and the altered count should only be shown in experiment number 4."
const countPath = path.join(__dirname, 'alter_count.json');
const origPath = path.join(__dirname, 'user_data.json');
const altPathEx3 = path.join(__dirname, '../ex3/altered_user_data.json');

const loadJSON = (filePath) => {
    if (!fs.existsSync(filePath)) return [];
    try {
        const raw = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(raw || '[]');
    } catch (e) {
        return [];
    }
};

const counts = loadJSON(countPath);
const originalUsers = loadJSON(origPath);
const alteredUsersEx3 = loadJSON(altPathEx3);

const targetQuery = process.argv[2]?.trim().toLowerCase();

console.log('='.repeat(70));
console.log('    EXPERIMENT 4 - ALTERATION COUNTER REPORT (EXCLUSIVE TO EX4)');
console.log('='.repeat(70));
console.log('Storage Rules:');
console.log('  * Altered Data File : ONLY in ex3/altered_user_data.json');
console.log('  * Altered Count File: ONLY in ex4/alter_count.json');
console.log('='.repeat(70));

if (counts.length === 0) {
    console.log('No alteration counts found in ex4/alter_count.json.');
    process.exit(0);
}

let filtered = counts;
if (targetQuery) {
    filtered = counts.filter(u => 
        (u.userId && u.userId.toLowerCase().includes(targetQuery)) ||
        (u.name && u.name.toLowerCase().includes(targetQuery))
    );
    if (filtered.length === 0) {
        console.log(`No records matching "${targetQuery}" found.`);
        process.exit(0);
    }
}

filtered.forEach((u, index) => {
    const orig = originalUsers.find(o => o.userId === u.userId);
    const altEx3 = alteredUsersEx3.find(a => a.userId === u.userId);
    console.log(`\n[User #${index + 1}]`);
    console.log(`Name               : ${u.name}`);
    console.log(`User ID            : ${u.userId}`);
    console.log(`Altered Count      : ${u.alterCount} time(s) [TRACKED ONLY IN EX4]`);
    console.log(`Last Altered       : ${u.lastAltered ? new Date(u.lastAltered).toLocaleString() : 'N/A'}`);
    if (orig && orig.cupboardConfig) {
        console.log(`Original Config    : Racks=${orig.cupboardConfig.racks}, Shelves=${orig.cupboardConfig.shelves}, Doors=${orig.cupboardConfig.doors}`);
    }
    if (altEx3 && altEx3.cupboardConfig) {
        console.log(`Altered Config(ex3): Racks=${altEx3.cupboardConfig.racks}, Shelves=${altEx3.cupboardConfig.shelves}, Doors=${altEx3.cupboardConfig.doors}`);
    }
});
console.log('\n' + '='.repeat(70));
