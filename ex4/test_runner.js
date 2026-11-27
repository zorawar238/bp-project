const http = require('http');
const fs = require('fs');
const path = require('path');

const userPathEx4 = path.join(__dirname, 'user_data.json');
const userPathEx3 = path.join(__dirname, '../ex3/user_data.json');
const userPathEx2 = path.join(__dirname, '../ex 2/user_data.json');

const altPathEx3 = path.join(__dirname, '../ex3/altered_user_data.json');
const altPathEx4 = path.join(__dirname, 'altered_user_data.json');
const altCountPathEx4 = path.join(__dirname, 'alter_count.json');

const makeRequest = (port, method, reqPath, data) => {
    return new Promise((resolve, reject) => {
        const payload = data ? JSON.stringify(data) : null;
        const options = {
            hostname: '127.0.0.1',
            port: port,
            path: reqPath,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {})
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(body) });
                } catch (e) {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });
        req.on('error', reject);
        if (payload) req.write(payload);
        req.end();
    });
};

const getDB = (p) => fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8') || '[]') : [];

async function runVerification() {
    console.log('='.repeat(70));
    console.log('      RUNNING EXPERIMENT 4 REACT JSX & MULTI-FOLDER VERIFICATION');
    console.log('='.repeat(70));

    // CHECK 1: File Storage Architecture Verification
    console.log('\n[CHECK 1] Architecture Rule Enforcement:');
    const ex3HasAltFile = fs.existsSync(altPathEx3);
    const ex4HasAltFile = fs.existsSync(altPathEx4);
    const ex4HasCountFile = fs.existsSync(altCountPathEx4);

    console.log(`- Altered data file in ex3 exists: ${ex3HasAltFile} [Expected: true]`);
    console.log(`- Altered data file in ex4 exists: ${ex4HasAltFile} [Expected: false - Altered file ONLY in ex3]`);
    console.log(`- Alteration count file in ex4 exists: ${ex4HasCountFile} [Expected: true - Count ONLY in ex4]`);

    if (ex4HasAltFile) {
        console.error('FAIL: altered_user_data.json should NOT be in ex4!');
        process.exit(1);
    }
    if (!ex3HasAltFile) {
        console.error('FAIL: altered_user_data.json must exist in ex3!');
        process.exit(1);
    }
    if (!ex4HasCountFile) {
        console.error('FAIL: alter_count.json must exist in ex4!');
        process.exit(1);
    }
    console.log('PASSED: Storage separation rule verified.');

    // CHECK 2: JSX Component Files Verification
    console.log('\n[CHECK 2] JSX Component File Verification:');
    const hasAppJsx = fs.existsSync(path.join(__dirname, 'App.jsx'));
    const hasExp4Jsx = fs.existsSync(path.join(__dirname, 'BP_Exp_4.jsx'));
    console.log(`- App.jsx exists: ${hasAppJsx}`);
    console.log(`- BP_Exp_4.jsx exists: ${hasExp4Jsx}`);
    if (!hasAppJsx || !hasExp4Jsx) {
        console.error('FAIL: Missing .jsx files in ex4!');
        process.exit(1);
    }
    console.log('PASSED: React .jsx files present.');

    // CHECK 3: 3-Way User Data Sync (ex4 -> ex3 & ex 2)
    console.log('\n[CHECK 3] Testing User Data Update from Ex 4 (Port 3002):');
    const testUserId = `USR-SYNC-TEST-${Date.now()}`;
    const testPayloadEx4 = {
        name: "SyncTestUser",
        userId: testUserId,
        loginTime: new Date().toISOString(),
        cupboardConfig: {
            racks: 5,
            shelves: 2,
            doors: "openclose",
            additionalDetails: { "source": "ex4_jsx" }
        }
    };

    const resEx4 = await makeRequest(3002, 'POST', '/save-user', testPayloadEx4);
    console.log(`- Ex4 /save-user response status: ${resEx4.status}`);

    const uEx4 = getDB(userPathEx4).find(u => u.userId === testUserId);
    const uEx3 = getDB(userPathEx3).find(u => u.userId === testUserId);
    const uEx2 = getDB(userPathEx2).find(u => u.userId === testUserId);

    console.log(`- Reflected in ex4/user_data.json: ${!!uEx4}`);
    console.log(`- Reflected in ex3/user_data.json: ${!!uEx3}`);
    console.log(`- Reflected in ex 2/user_data.json: ${!!uEx2}`);

    if (!uEx4 || !uEx3 || !uEx2) {
        console.error('FAIL: Ex4 update did not sync to all 3 folders!');
        process.exit(1);
    }
    console.log('PASSED: Ex4 updates reflected in ex3 and ex 2.');

    // CHECK 4: 3-Way User Data Sync (ex3 -> ex4 & ex 2)
    console.log('\n[CHECK 4] Testing User Data Update from Ex 3 (Port 3001):');
    testPayloadEx4.cupboardConfig.racks = 3;
    testPayloadEx4.cupboardConfig.additionalDetails.source = "ex3_update";
    const resEx3 = await makeRequest(3001, 'PUT', `/api/users/${testUserId}`, testPayloadEx4);
    console.log(`- Ex3 PUT /api/users/:id response status: ${resEx3.status}`);

    const uEx4_afterEx3 = getDB(userPathEx4).find(u => u.userId === testUserId);
    const uEx3_afterEx3 = getDB(userPathEx3).find(u => u.userId === testUserId);
    const uEx2_afterEx3 = getDB(userPathEx2).find(u => u.userId === testUserId);

    console.log(`- ex4 racks updated to 3: ${uEx4_afterEx3?.cupboardConfig?.racks === 3}`);
    console.log(`- ex3 racks updated to 3: ${uEx3_afterEx3?.cupboardConfig?.racks === 3}`);
    console.log(`- ex 2 racks updated to 3: ${uEx2_afterEx3?.cupboardConfig?.racks === 3}`);

    if (uEx4_afterEx3?.cupboardConfig?.racks !== 3 || uEx2_afterEx3?.cupboardConfig?.racks !== 3) {
        console.error('FAIL: Ex3 update did not sync to ex4 and ex 2!');
        process.exit(1);
    }
    console.log('PASSED: Ex3 updates reflected in ex4 and ex 2.');

    // CHECK 5: 3-Way User Data Sync (ex 2 -> ex3 & ex4)
    console.log('\n[CHECK 5] Testing User Data Update from Ex 2 (Port 3000):');
    testPayloadEx4.cupboardConfig.shelves = 6;
    testPayloadEx4.cupboardConfig.additionalDetails.source = "ex2_update";
    const resEx2 = await makeRequest(3000, 'POST', '/save-user', testPayloadEx4);
    console.log(`- Ex 2 /save-user response status: ${resEx2.status}`);

    const uEx4_afterEx2 = getDB(userPathEx4).find(u => u.userId === testUserId);
    const uEx3_afterEx2 = getDB(userPathEx3).find(u => u.userId === testUserId);
    const uEx2_afterEx2 = getDB(userPathEx2).find(u => u.userId === testUserId);

    console.log(`- ex4 shelves updated to 6: ${uEx4_afterEx2?.cupboardConfig?.shelves === 6}`);
    console.log(`- ex3 shelves updated to 6: ${uEx3_afterEx2?.cupboardConfig?.shelves === 6}`);
    console.log(`- ex 2 shelves updated to 6: ${uEx2_afterEx2?.cupboardConfig?.shelves === 6}`);

    if (uEx4_afterEx2?.cupboardConfig?.shelves !== 6 || uEx3_afterEx2?.cupboardConfig?.shelves !== 6) {
        console.error('FAIL: Ex 2 update did not sync to ex3 and ex4!');
        process.exit(1);
    }
    console.log('PASSED: Ex 2 updates reflected in ex3 and ex4.');

    // CHECK 6: Alteration Tracking Verification
    console.log('\n[CHECK 6] Testing Alteration Logic & Exclusive Count Tracking:');
    const alterPayload = {
        name: "SyncTestUser",
        cupboardConfig: {
            racks: 6,
            shelves: 6,
            doors: "sliding",
            additionalDetails: { "altered": "yes" }
        }
    };

    // Alter via Ex4
    const altRes1 = await makeRequest(3002, 'POST', `/api/users/${testUserId}/altered`, alterPayload);
    console.log(`- Ex4 alteration #1 status: ${altRes1.status}, reported alterCount: ${altRes1.data.alterCount}`);

    // Check ex3 altered_user_data.json
    const ex3AltRecord = getDB(altPathEx3).find(u => u.userId === testUserId);
    console.log(`- Record present in ex3/altered_user_data.json: ${!!ex3AltRecord}`);
    console.log(`- ex3/altered_user_data.json has NO alterCount: ${ex3AltRecord?.alterCount === undefined}`);

    // Check ex4 alter_count.json
    const ex4CountRecord = getDB(altCountPathEx4).find(c => c.userId === testUserId);
    console.log(`- Record present in ex4/alter_count.json: ${!!ex4CountRecord}`);
    console.log(`- ex4 alterCount value: ${ex4CountRecord?.alterCount}`);

    // Second alteration via Ex4
    const altRes2 = await makeRequest(3002, 'POST', `/api/users/${testUserId}/altered`, alterPayload);
    const ex4CountRecord2 = getDB(altCountPathEx4).find(c => c.userId === testUserId);
    console.log(`- After alteration #2, ex4 alterCount: ${ex4CountRecord2?.alterCount} [Expected: 2]`);

    if (ex4CountRecord2?.alterCount !== 2 || ex3AltRecord?.alterCount !== undefined) {
        console.error('FAIL: Alteration counter not strictly separated!');
        process.exit(1);
    }
    console.log('PASSED: Altered file exclusively in ex3 without count; Altered count exclusively in ex4.');

    // CLEANUP test user
    await makeRequest(3002, 'DELETE', `/api/users/${testUserId}`);
    console.log('\n[CLEANUP] Deleted temporary test user across all systems.');

    console.log('\n' + '='.repeat(70));
    console.log('      ALL CHECKS PASSED PERFECTLY!');
    console.log('='.repeat(70));
}

runVerification().catch(err => {
    console.error('Test execution error:', err);
    process.exit(1);
});
