const fs = require('fs');
const assert = require('assert');
const path = require('path');

const BASE_URL = 'http://localhost:5000/api';
const REPORT_FILE = path.join(__dirname, '../test_report.md');

let reportContent = '# Finance Dashboard API Test Report\n\n';
let passedCount = 0;
let failedCount = 0;

function logSection(title) {
    const text = `\n## ${title}\n`;
    reportContent += text;
    console.log(text);
}

function logTest(name, passed, details = '') {
    const symbol = passed ? '✅' : '❌';
    const text = `- ${symbol} **${name}** ${details ? '(' + details + ')' : ''}\n`;
    reportContent += text;
    console.log(`${symbol} ${name} ${details}`);
    if (passed) passedCount++;
    else failedCount++;
}

async function request(method, path, body = null, token = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    
    const options = { method, headers };
    if (body) options.body = JSON.stringify(body);
    
    const start = Date.now();
    const response = await fetch(`${BASE_URL}${path}`, options);
    const latency = Date.now() - start;

    const data = await response.text();
    let jsonData = data;
    try { jsonData = JSON.parse(data); } catch(e) {}
    
    return { status: response.status, data: jsonData, latency };
}

async function runTests() {
    reportContent += `**Date:** ${new Date().toLocaleString()}\n`;
    reportContent += `**Target URL:** ${BASE_URL}\n\n`;

    let adminToken, analystToken, viewerToken;

    // --- 1. Authentication Testing ---
    logSection('1. Authentication Testing');
    
    // Valid Login - Admin
    let res = await request('POST', '/auth/login', { email: 'admin1@finance.com', password: 'password123' });
    if (res.status === 200 && res.data.token) {
        adminToken = res.data.token;
        logTest('Admin Login (Valid)', true);
    } else {
        logTest('Admin Login (Valid)', false, `Status: ${res.status}`);
    }

    // Valid Login - Analyst
    res = await request('POST', '/auth/login', { email: 'analyst1@finance.com', password: 'password123' });
    if (res.status === 200 && res.data.token) {
        analystToken = res.data.token;
        logTest('Analyst Login (Valid)', true);
    } else {
        logTest('Analyst Login (Valid)', false);
    }

    // Valid Login - Viewer
    res = await request('POST', '/auth/login', { email: 'viewer1@finance.com', password: 'password123' });
    if (res.status === 200 && res.data.token) {
        viewerToken = res.data.token;
        logTest('Viewer Login (Valid)', true);
    } else {
        logTest('Viewer Login (Valid)', false);
    }

    // Invalid Login
    res = await request('POST', '/auth/login', { email: 'admin1@finance.com', password: 'wrongpassword' });
    logTest('Invalid Credentials', res.status === 401 || res.status === 400);

    // Missing Token Access
    res = await request('GET', '/dashboard/summary');
    logTest('Missing Token Access', res.status === 401);

    // Expired/Invalid Token Access
    res = await request('GET', '/dashboard/summary', null, 'invalid.token.here');
    logTest('Invalid Token Access', res.status === 401);

    // --- 2. Role-Based Access Control (RBAC) ---
    logSection('2. Role-Based Access Control (RBAC)');

    // Viewer limitations
    res = await request('GET', '/transactions', null, viewerToken);
    logTest('Viewer cannot access /transactions', res.status === 403);
    
    // Analyst limitations
    res = await request('GET', '/transactions', null, analystToken);
    logTest('Analyst CAN read /transactions', res.status === 200);

    const testTx = { amount: 100, type: 'Expense', category: 'Misc', notes: 'Test' };
    res = await request('POST', '/transactions', testTx, analystToken);
    logTest('Analyst cannot create transactions', res.status === 403);

    // --- 3. API Testing (Admin Full Access) ---
    logSection('3. API Testing (CRUD, Pagination, Filters)');

    // Create Transaction
    res = await request('POST', '/transactions', testTx, adminToken);
    logTest('Admin Create Transaction', res.status === 201, `Latency: ${res.latency}ms`);
    const newTxId = res.data._id || (res.data.data && res.data.data._id);

    // Pagination & Filters
    res = await request('GET', '/transactions?page=1&limit=5&type=Expense', null, adminToken);
    logTest('Transactions GET w/ Pagination & Filters', res.status === 200 && (res.data.transactions || res.data.data));

    // Update Transaction
    if (newTxId) {
        res = await request('PUT', `/transactions/${newTxId}`, { amount: 150 }, adminToken);
        logTest('Admin Update Transaction', res.status === 200, `Latency: ${res.latency}ms`);
    } else {
        logTest('Admin Update Transaction', false, 'Tx ID missing');
    }

    // --- 4. Soft Delete Validation ---
    logSection('4. Soft Delete Validation');
    if (newTxId) {
        res = await request('DELETE', `/transactions/${newTxId}`, null, adminToken);
        logTest('Admin Delete Transaction (Soft)', res.status === 200);

        // Verify it's not in standard queries
        res = await request('GET', `/transactions/${newTxId}`, null, adminToken);
        logTest('Deleted transaction hidden from GET By ID', res.status === 404);
    } else {
        logTest('Admin Delete Transaction (Soft)', false, 'Tx ID missing');
    }

    // Checking if DB has isDeleted leakage (assuming 5 pre-seeded soft deletes exist from seed step)
    res = await request('GET', '/transactions?limit=100', null, adminToken);
    const dataList = res.data.data || res.data.transactions || [];
    const hasDeleted = dataList.some(tx => tx.isDeleted === true);
    logTest('No soft-deleted data leaks in GET lists', !hasDeleted, `${dataList.length} total tx fetched`);

    // --- 5. Aggregation Pipeline Testing ---
    logSection('5. Aggregation Pipeline Validation');
    res = await request('GET', '/dashboard/summary', null, adminToken);
    if (res.status === 200) {
        const summary = res.data.data || res.data;
        const overview = summary.overview || {};
        const netMatches = overview.netBalance === (overview.totalIncome - overview.totalExpense);
        logTest('Dashboard Aggregation Correctness', netMatches, `Net Balance Logic Valid: ${overview.netBalance}`);
    } else {
        logTest('Dashboard Aggregation Correctness', false, 'Summary failed');
    }

    // --- 6. Edge Case & Negative Testing ---
    logSection('6. Edge Case & Negative Testing');
    res = await request('POST', '/transactions', {}, adminToken);
    logTest('Empty Payload Handled (Create)', res.status === 400);

    res = await request('POST', '/transactions', { amount: -50, type: 'Income', category: 'Misc' }, adminToken);
    logTest('Invalid Constraint: Negative Amount', res.status === 400);

    res = await request('GET', '/transactions/invalid-object-id', null, adminToken);
    logTest('Invalid ObjectId Handled properly', res.status === 400 || res.status === 404);

    // --- 7. Performance Testing ---
    logSection('7. Performance Testing');
    const promises = [];
    for (let i = 0; i < 20; i++) {
        promises.push(request('GET', '/dashboard/summary', null, adminToken));
    }
    const startPerf = Date.now();
    const results = await Promise.all(promises);
    const endPerf = Date.now();
    const allSuccess = results.every(r => r.status === 200);
    const avgLatency = results.reduce((acc, r) => acc + r.latency, 0) / 20;
    
    logTest('Concurrent API Bursts (20 req)', allSuccess, `Total Duration: ${endPerf - startPerf}ms, Avg Latency: ${avgLatency.toFixed(2)}ms`);


    // --- Summary Phase ---
    reportContent = reportContent.replace('## Summary\n\n', `## Summary\n**Passed:** ${passedCount}\n**Failed:** ${failedCount}\n\n`);
    
    fs.writeFileSync(REPORT_FILE, reportContent);
    console.log(`\nTests completed. Results written to test_report.md -> Passed: ${passedCount}, Failed: ${failedCount}`);
}

runTests().catch(console.error);
