const ip_ad = sessionStorage.getItem('ip_ad') || window.location.host;

async function fetchLogs() {
    const employeeId = document.getElementById('empId').value.trim();
    if (!employeeId) {
        alert('Please enter an Employee ID');
        return;
    }

    try {
        const response = await fetch(`https://${ip_ad}/LogInOut/allemp/${employeeId}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        if (response.ok) {
            const logs = await response.json();
            displayLogs(logs);
        } else {
            alert('No logs found for Employee ID: ' + employeeId);
        }
    } catch (error) {
        console.error('Network error:', error);
        alert('Network error: ' + error.message);
    }
}

function formatDate(timeValue) {
    // Backend sends ISO datetime string like "2026-04-27T12:33:17.633288"
    if (!timeValue) return 'N/A';
    
    // Try parsing as ISO date string directly
    const date = new Date(timeValue);
    
    if (isNaN(date.getTime())) {
        // Try as milliseconds integer
        const date2 = new Date(parseInt(timeValue));
        if (!isNaN(date2.getTime())) {
            return date2.toLocaleString('en-IN', {
                year: 'numeric', month: 'short', day: '2-digit',
                hour: '2-digit', minute: '2-digit', second: '2-digit'
            });
        }
        return 'Invalid Date';
    }

    return date.toLocaleString('en-IN', {
        year: 'numeric', month: 'short', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
}

function getStatusInfo(log) {
    // status is a boolean true/false (JSON), NOT the string "True"
    const isOnSite = log.status === true;
    const dist = parseFloat(log.dist);

    let reason = '';
    if (!isOnSite) {
        if (dist === 0) {
            reason = 'Initial registration record';
        } else if (dist > 100000) {
            reason = `Very far from work zone (${Math.round(dist / 1000)}km away)`;
        } else if (dist > 500) {
            reason = `Outside geo-fence boundary (${Math.round(dist)}m from zone)`;
        } else {
            reason = 'Distance check failed — just outside boundary';
        }
    } else {
        reason = 'Within geo-fence zone ✓';
    }

    return { isOnSite, reason };
}

function displayLogs(logs) {
    const tableBody = document.getElementById('logs-body');
    tableBody.innerHTML = '';

    if (!logs || logs.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center; padding:2rem; color:var(--text-muted);">
                    No attendance records found for this employee.
                </td>
            </tr>`;
        return;
    }

    logs.forEach(log => {
        const row = document.createElement('tr');
        const { isOnSite, reason } = getStatusInfo(log);
        const statusClass = isOnSite ? 'status-true' : 'status-false';
        const statusText = isOnSite ? '✓ On-Site' : '✗ Off-Site';
        const distDisplay = Math.round(parseFloat(log.dist));
        const distColor = distDisplay > 500 ? '#ef4444' : '#16a34a';

        row.innerHTML = `
            <td><code style="background:#f1f5f9; padding:2px 8px; border-radius:4px;">#${log.sno}</code></td>
            <td style="color:${distColor}; font-weight:600;">${distDisplay}m</td>
            <td style="font-size:0.9rem;">${formatDate(log.time)}</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            <td style="font-size:0.8rem; color:var(--text-muted); max-width:220px;">${reason}</td>
        `;
        tableBody.appendChild(row);
    });
}