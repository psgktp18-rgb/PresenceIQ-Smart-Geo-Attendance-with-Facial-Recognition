const ip_ad = sessionStorage.getItem('ip_ad') || window.location.host;

async function deleteEmployee(id, name) {
    if (!confirm(`⚠️ Are you sure you want to permanently delete "${name}" (ID: ${id})?\n\nThis cannot be undone.`)) return;

    try {
        const response = await fetch(`https://${ip_ad}/employees/${id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
        });

        if (response.ok) {
            alert(`✅ Employee "${name}" has been removed successfully.`);
            // Refresh the table
            updateAllEmployeesHours().then(fetchEmployees);
        } else {
            alert('❌ Failed to delete employee. Please try again.');
        }
    } catch (error) {
        console.error('Delete error:', error);
        alert('Network error while deleting.');
    }
}

async function updateAllEmployeesHours() {
    try {
        const response = await fetch(`https://${ip_ad}/employee/working_hours`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const data = await response.json();
            console.log('Update successful:', data.message);
        } else {
            const error = await response.json();
            console.error('Update failed:', error);
        }
    } catch (error) {
        console.error('Network error:', error);
    }
}

async function fetchEmployees() {
    try {
        const response = await fetch(`https://${ip_ad}/employees`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error(`Error: ${response.status}`);
        }

        const employees = await response.json();
        await displayEmployees(employees); // Ensure display completes before moving on
    } catch (error) {
        console.error('Failed to fetch employees:', error);
    }
}

async function fetchEmployee(emp) {
    try {
        const response2 = await fetch(`https://${ip_ad}/LogInOut/${emp.id}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response2.ok) {
            throw new Error(`Error: ${response2.status}`);
        }

        return await response2.json();
    } catch (error) {
        console.error('Failed to fetch employee logs:', error);
    }
}

async function displayEmployees(employees) {
    const tableBody = document.getElementById('employee-table-body');
    if (!tableBody) return;
    tableBody.innerHTML = ''; 

    for (const employee of employees) {
        try {
            const emp_inout = await fetchEmployee(employee);
            const row = document.createElement('tr');

            // 1. Employee (Photo + Name)
            const employeeCell = document.createElement('td');
            employeeCell.innerHTML = `
                <div class="employee-info">
                    <img src="https://${ip_ad}/get_photo/${employee.id}" class="avatar" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(employee.name)}&background=random'">
                    <div class="name-stack">
                        <b>${employee.name}</b>
                        <span>${employee.id}</span>
                    </div>
                </div>
            `;
            row.appendChild(employeeCell);

            // 2. ID
            const idCell = document.createElement('td');
            idCell.innerHTML = `<code style="background:#f1f5f9; padding:2px 6px; border-radius:4px;">#${employee.id}</code>`;
            row.appendChild(idCell);

            // 3. Position (hide-mobile)
            const positionCell = document.createElement('td');
            positionCell.className = 'hide-mobile';
            positionCell.textContent = employee.position;
            row.appendChild(positionCell);

            // 4. Last Distance (hide-mobile)
            const distanceCell = document.createElement('td');
            distanceCell.className = 'hide-mobile';
            const distance = emp_inout ? Math.round(emp_inout.dist) : '---';
            distanceCell.innerHTML = `<span style="color:var(--text-muted)">${distance} m</span>`;
            row.appendChild(distanceCell);

            // 5. Status
            const statusCell = document.createElement('td');
            let statusClass = 'status-na';
            let statusText = 'Unknown';
            if (emp_inout) {
                statusClass = emp_inout.status === "True" ? 'status-in' : 'status-out';
                statusText = emp_inout.status === "True" ? 'On-Site' : 'Off-Site';
            }
            statusCell.innerHTML = `<span class="status-badge ${statusClass}">${statusText}</span>`;
            row.appendChild(statusCell);

            // 6. Work Hours
            const hourCell = document.createElement('td');
            hourCell.innerHTML = `<span class="hours-badge">${parseFloat(employee.hrs_worked).toFixed(2)}h</span>`;
            row.appendChild(hourCell);

            // 7. Delete Button
            const actionCell = document.createElement('td');
            actionCell.innerHTML = `
                <button class="btn-delete" onclick="deleteEmployee(${employee.id}, '${employee.name.replace(/'/g, "\\'")}')"
                    title="Delete ${employee.name} from system">
                    <i class="fas fa-trash-alt"></i> Delete
                </button>
            `;
            row.appendChild(actionCell);

            tableBody.appendChild(row);
        } catch (error) {
            console.error('Error rendering employee row:', error);
        }
    }
}

// Fetch and display employees when the page loads
(async () => {
    await updateAllEmployeesHours(); // Wait for the update to complete
    await fetchEmployees(); // Then fetch and display employees
})();
// Function to fetch total working hours from the server


// Example usage
//const employeeId = 1; // Replace with the actual employee ID you want to query



document.addEventListener('DOMContentLoaded', function() {
document.getElementById('logoutButton').addEventListener('click', async function() {
            try {
                // Make a request to the logout route on the server



                    // Redirect to the login page after successful logout
                    window.location.href = 'logout.html';



            } catch (error) {
                console.error('Error:', error);
                alert('An error occurred during logout. Please try again.');
            }
        });
         });
