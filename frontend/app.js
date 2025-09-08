// ===== Grab Elements =====
const targetInput = document.getElementById('target');
const scanModeDropdown = document.getElementById('scanModeDropdown');
const btnStart = document.getElementById('btnStart');
const btnCancel = document.getElementById('btnCancel');
const btnReport = document.getElementById('btnReport');
const statusText = document.getElementById('statusText');
const percentText = document.getElementById('percentText');
const progressBar = document.getElementById('bar');
const tbody = document.getElementById('tbody');

let scanId = null;
let scanInterval = null;

// ===== Dropdown Logic =====
const scanModeSelected = scanModeDropdown.querySelector('.selected');
const scanModeOptions = scanModeDropdown.querySelectorAll('.option');

scanModeOptions.forEach(option => {
    option.addEventListener('click', () => {
        scanModeSelected.textContent = option.textContent;
        scanModeDropdown.classList.remove('open');
    });
});

// Close dropdown when clicking outside
window.addEventListener('click', e => {
    if (!scanModeDropdown.contains(e.target)) {
        scanModeDropdown.classList.remove('open');
    }
});

// ===== Start Scan =====
btnStart.addEventListener('click', async () => {
    const targetURL = targetInput.value.trim();
    if (!targetURL) {
        alert('Please enter a Target URL.');
        return;
    }

    // Reset UI
    tbody.innerHTML = '';
    statusText.textContent = 'Scanning...';
    percentText.textContent = '0%';
    progressBar.style.width = '0%';
    btnStart.disabled = true;
    btnCancel.disabled = false;
    btnReport.disabled = true;

    try {
        // Call Node backend to start scan
        const res = await fetch('http://localhost:3000/start-scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ target: targetURL })
        });
        const data = await res.json();
        scanId = data.scanId;

        // Poll for progress every 2 seconds
        scanInterval = setInterval(async () => {
            const statusRes = await fetch(`http://localhost:3000/scan-status/${scanId}`);
            const statusData = await statusRes.json();
            const progress = parseInt(statusData.progress, 10);

            percentText.textContent = progress + '%';
            progressBar.style.width = progress + '%';

            if (progress >= 100) {
                clearInterval(scanInterval);
                statusText.textContent = 'Scan Complete';
                btnStart.disabled = false;
                btnCancel.disabled = true;
                btnReport.disabled = false;

                // Fetch results
                const resultsRes = await fetch(`http://localhost:3000/scan-results/${scanId}`);
                const resultsData = await resultsRes.json();
                populateTable(resultsData.alerts);
            }
        }, 2000);

    } catch (err) {
        console.error(err);
        alert('Error starting scan.');
        statusText.textContent = 'Idle';
        btnStart.disabled = false;
        btnCancel.disabled = true;
    }
});

// ===== Cancel Scan =====
btnCancel.addEventListener('click', async () => {
    if (!scanId) return;

    try {
        await fetch(`http://localhost:3000/cancel-scan/${scanId}`);
    } catch (err) {
        console.error('Error cancelling scan:', err);
    }

    clearInterval(scanInterval);
    scanId = null;
    statusText.textContent = 'Idle';
    percentText.textContent = '0%';
    progressBar.style.width = '0%';
    btnStart.disabled = false;
    btnCancel.disabled = true;
});

// ===== Populate Results Table =====
function populateTable(alerts) {
    tbody.innerHTML = '';

    if (!alerts || alerts.length === 0) {
        const tr = document.createElement('tr');
        ['-', '-', '-', '-', '-'].forEach(val => {
            const td = document.createElement('td');
            td.textContent = val;
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
        return;
    }

    alerts.forEach(item => {
        const tr = document.createElement('tr');
        ['risk', 'alert', 'url', 'solution', 'references'].forEach(key => {
            const td = document.createElement('td');
            td.textContent = item[key] || '-';
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });
}

// ===== Download PDF Placeholder =====
btnReport.addEventListener('click', () => {
    alert('PDF download feature not implemented yet.');
});
