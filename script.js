const API_BASE_URL = "https://govportal-backend-zxt5.onrender.com/api/grievances";
const AUTH_URL = "https://govportal-backend-zxt5.onrender.com/api/auth";

function checkAuth() {
    return localStorage.getItem('user_email') !== null;
}

function updateNavAuth() {
    if (checkAuth()) {
        const loginBtn = document.getElementById('nav-login-btn');
        const registerBtn = document.getElementById('nav-register-btn');
        const logoutBtn = document.getElementById('nav-logout-btn');
        if (loginBtn) loginBtn.classList.add('hidden');
        if (registerBtn) registerBtn.classList.add('hidden');
        if (logoutBtn) logoutBtn.classList.remove('hidden');
    } else {
        const loginBtn = document.getElementById('nav-login-btn');
        const registerBtn = document.getElementById('nav-register-btn');
        const logoutBtn = document.getElementById('nav-logout-btn');
        if (loginBtn) loginBtn.classList.remove('hidden');
        if (registerBtn) registerBtn.classList.remove('hidden');
        if (logoutBtn) logoutBtn.classList.add('hidden');
    }
}

document.addEventListener('DOMContentLoaded', updateNavAuth);

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');

    if (modalId === 'submitModal') {
        const form = document.getElementById('grievanceForm');
        if (form) form.reset();
        hideAlert();
    } else if (modalId === 'trackModal') {
        const trackIdInput = document.getElementById('trackId');
        if (trackIdInput) trackIdInput.value = '';
        const trackResult = document.getElementById('trackResult');
        if (trackResult) trackResult.classList.add('hidden');
    }
}

function showAlert(message, isSuccess = true) {
    const alertBox = document.getElementById('submitAlert');
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `alert ${isSuccess ? 'alert-success' : 'alert-error'}`;
    alertBox.classList.remove('hidden');
}

function hideAlert() {
    const alertBox = document.getElementById('submitAlert');
    if (alertBox) alertBox.classList.add('hidden');
}

async function submitComplaint(event) {
    event.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    if (!submitBtn) return;
    submitBtn.textContent = 'Submitting...';
    submitBtn.disabled = true;
    hideAlert();

    const payload = {
        title: document.getElementById('gTitle').value,
        category: document.getElementById('gCategory').value,
        location: document.getElementById('gLocation').value,
        description: document.getElementById('gDescription').value
    };

    try {
        const response = await fetch(`${API_BASE_URL}/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok) {
            showAlert(`Success! Your Grievance ID is: ${data._id}`);
            document.getElementById('grievanceForm').reset();
        } else {
            showAlert(`Error: ${data.message}`, false);
        }
    } catch (error) {
        console.error("Submission Error:", error);
        showAlert("Failed to connect. Please ensure the backend is running.", false);
    } finally {
        submitBtn.textContent = 'Submit Grievance';
        submitBtn.disabled = false;
    }
}

async function trackComplaint(event) {
    event.preventDefault();

    const trackBtn = document.getElementById('trackBtn');
    const trackIdInput = document.getElementById('trackId');
    if (!trackBtn || !trackIdInput) return;

    const trackId = trackIdInput.value.trim();
    const resultBox = document.getElementById('trackResult');

    trackBtn.textContent = 'Checking...';
    trackBtn.disabled = true;
    if (resultBox) resultBox.classList.add('hidden');

    try {
        const response = await fetch(`${API_BASE_URL}/${trackId}`);
        const data = await response.json();

        if (resultBox) resultBox.classList.remove('hidden');

        if (response.ok) {
            const date = new Date(data.createdAt).toLocaleDateString();

            const statusClass = {
                'Pending': 'status-pending',
                'Resolving': 'status-resolving',
                'Resolved': 'status-resolved',
                'Escalated': 'status-escalated'
            }[data.status] || 'status-pending';

            if (resultBox) resultBox.innerHTML = `
                <h4>${data.title}</h4>
                <p style="margin-bottom: 0.5rem;"><small><strong>Category:</strong> ${data.category} | <strong>Location:</strong> ${data.location}</small></p>
                <p><small><strong>Submitted:</strong> ${date}</small></p>
                <div class="status-badge ${statusClass}">Status: ${data.status}</div>
                <p style="margin-top: 1rem; font-size: 0.9rem; color: #64748b;">"${data.description}"</p>
            `;
        } else {
            if (resultBox) resultBox.innerHTML = `
                <div class="alert alert-error" style="margin: 0;">
                    No grievance found with the provided ID.
                </div>
            `;
        }
    } catch (error) {
        console.error("Tracking Error:", error);
        if (resultBox) {
            resultBox.classList.remove('hidden');
            resultBox.innerHTML = `
                <div class="alert alert-error" style="margin: 0;">
                    Failed to connect to the server. Please ensure the backend is running.
                </div>
            `;
        }
    } finally {
        trackBtn.textContent = 'Check Status';
        trackBtn.disabled = false;
    }
}

async function handleRegister(event) {
    event.preventDefault();
    const btn = document.getElementById('registerBtn');
    if (!btn) return;
    btn.disabled = true;
    btn.textContent = 'Registering...';

    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const alertBox = document.getElementById('registerAlert');
    if (alertBox) alertBox.classList.add('hidden');

    try {
        const res = await fetch(`${AUTH_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        let data;
        try {
            data = await res.json();
        } catch (e) {
            data = { message: "Unexpected server response" };
        }

        if (res.ok) {
            if (alertBox) {
                alertBox.textContent = 'Registration successful! Please login.';
                alertBox.className = 'alert alert-success';
                alertBox.classList.remove('hidden');
            }
            setTimeout(() => {
                closeModal('registerModal');
                openModal('loginModal');
                if (alertBox) alertBox.classList.add('hidden');
            }, 1500);
        } else {
            if (alertBox) {
                alertBox.textContent = data.message || 'Registration failed';
                alertBox.className = 'alert alert-error';
                alertBox.classList.remove('hidden');
            }
        }
    } catch (err) {
        if (alertBox) {
            alertBox.textContent = 'Server error. Try again.';
            alertBox.className = 'alert alert-error';
            alertBox.classList.remove('hidden');
        }
    } finally {
        btn.disabled = false;
        btn.textContent = 'Register';
    }
}

async function handleLogin(event) {
    event.preventDefault();
    const btn = document.getElementById('loginBtn');
    if (!btn) return;
    btn.disabled = true;
    btn.textContent = 'Logging in...';

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const alertBox = document.getElementById('loginAlert');
    if (alertBox) alertBox.classList.add('hidden');

    try {
        const res = await fetch(`${AUTH_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        let data;
        try {
            data = await res.json();
        } catch (e) {
            data = { message: "Unexpected server response" };
        }

        if (res.ok) {
            localStorage.setItem('user_email', data.email);
            updateNavAuth();
            closeModal('loginModal');
            document.getElementById('loginForm').reset();
            if (alertBox) alertBox.classList.add('hidden');
        } else {
            if (alertBox) {
                alertBox.textContent = data.message || 'Login failed';
                alertBox.className = 'alert alert-error';
                alertBox.classList.remove('hidden');
            }
        }
    } catch (err) {
        if (alertBox) {
            alertBox.textContent = 'Server error. Try again.';
            alertBox.className = 'alert alert-error';
            alertBox.classList.remove('hidden');
        }
    } finally {
        btn.disabled = false;
        btn.textContent = 'Login';
    }
}

function logoutUser() {
    localStorage.removeItem('user_email');
    updateNavAuth();
    alert("Logged out successfully");
}