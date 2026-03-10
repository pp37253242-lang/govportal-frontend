const API_BASE_URL = "https://govportal-backend-zxt5.onrender.com/api/grievances";

document.addEventListener('DOMContentLoaded', fetchGrievances);

async function fetchGrievances() {
    const tableBody = document.getElementById('grievanceTableBody');
    tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem;">Loading data...</td></tr>';

    try {
        const response = await fetch(API_BASE_URL);
        const data = await response.json();

        if (response.ok) {
            updateStats(data);
            renderTable(data);
        } else {
            tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--error-color);">Error fetching data: ${data.message}</td></tr>`;
        }
    } catch (error) {
        console.error("Fetch Error:", error);
        tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--error-color);">Failed to connect to backend server. Verify it is running.</td></tr>';
    }
}

function updateStats(data) {
    const total = data.length;
    const pending = data.filter(g => g.status === 'Pending').length;
    const resolved = data.filter(g => g.status === 'Resolved').length;

    document.getElementById('statTotal').innerText = total;
    document.getElementById('statPending').innerText = pending;
    document.getElementById('statResolved').innerText = resolved;
}

function renderTable(data) {
    const tableBody = document.getElementById('grievanceTableBody');
    tableBody.innerHTML = '';

    if (data.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem;">No grievances found.</td></tr>';
        return;
    }


    data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    data.forEach(g => {
        const date = new Date(g.createdAt).toLocaleDateString();

        const statusClass = {
            'Pending': 'status-pending',
            'Resolving': 'status-resolving',
            'Resolved': 'status-resolved',
            'Escalated': 'status-escalated'
        }[g.status] || 'status-pending';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-family: monospace; font-size: 0.9em; color: var(--text-secondary);">${g._id}</td>
            <td>${date}</td>
            <td>${g.category}</td>
            <td>
                <strong>${g.title}</strong><br>
                <small style="color: var(--text-secondary);">${g.location}</small>
            </td>
            <td><div class="status-badge ${statusClass}">${g.status}</div></td>
            <td>
                <select class="action-select" onchange="updateStatus('${g._id}', this.value)">
                    <option value="" disabled selected>Change Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Resolving">Resolving</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Escalated">Escalated</option>
                </select>
                <button class="action-btn" onclick="deleteGrievance('${g._id}')" title="Delete">🗑️</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

async function updateStatus(id, newStatus) {
    try {
        const response = await fetch(`${API_BASE_URL}/update/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
        });

        if (response.ok) {
            fetchGrievances();
        } else {
            alert('Failed to update status');
        }
    } catch (error) {
        console.error("Update Error:", error);
        alert('Error communicating with backend');
    }
}

async function deleteGrievance(id) {
    if (!confirm("Are you sure you want to delete this grievance? This action cannot be undone.")) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/delete/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            fetchGrievances();
        } else {
            alert('Failed to delete grievance');
        }
    } catch (error) {
        console.error("Delete Error:", error);
        alert('Error communicating with backend');
    }
}
