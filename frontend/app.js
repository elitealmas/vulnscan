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

// ===== Scan Simulation =====
let scanInterval = null;

btnStart.addEventListener('click', () => {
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

    let progress = 0;

    // Simulate scan progress
    scanInterval = setInterval(() => {
        progress += Math.floor(Math.random() * 10) + 5; // random progress
        if (progress >= 100) progress = 100;

        percentText.textContent = progress + '%';
        progressBar.style.width = progress + '%';

        if (progress === 100) {
            clearInterval(scanInterval);
            statusText.textContent = 'Scan Complete';
            btnStart.disabled = false;
            btnCancel.disabled = true;
            btnReport.disabled = false;

            populateTable(targetURL, scanModeSelected.textContent);
        }
    }, 500);
});

// Cancel Scan
btnCancel.addEventListener('click', () => {
    clearInterval(scanInterval);
    statusText.textContent = 'Idle';
    percentText.textContent = '0%';
    progressBar.style.width = '0%';
    btnStart.disabled = false;
    btnCancel.disabled = true;
});

// ===== Populate Results Table =====
function populateTable(url, mode) {
    // For now, let's just mock data
    const results = [
        {risk: 'High', alert: 'SQL Injection', url: url + '/login', solution: 'Use prepared statements', refs: 'OWASP' },
        {risk: 'Medium', alert: 'XSS', url: url + '/comment', solution: 'Escape output', refs: 'OWASP' },
        // Uncomment the next line to test "no results"
        // []
    ];

    tbody.innerHTML = '';

    if (!results.length) {
        // Show empty row with '-'
        const tr = document.createElement('tr');
        ['-', '-', '-', '-', '-'].forEach(val => {
            const td = document.createElement('td');
            td.textContent = val;
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
        return;
    }

    results.forEach(item => {
        const tr = document.createElement('tr');
        ['risk', 'alert', 'url', 'solution', 'refs'].forEach(key => {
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
