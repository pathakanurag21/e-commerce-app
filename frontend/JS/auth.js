const API_URL = 'http://localhost:5000/api/auth';
let isLogin = true;

const formTitle = document.getElementById('formTitle');
const nameGroup = document.getElementById('nameGroup');
const submitBtn = document.getElementById('submitBtn');
const toggleAuth = document.getElementById('toggleAuth');
const authForm = document.getElementById('authForm');

toggleAuth.addEventListener('click', () => {
    isLogin = !isLogin;
    formTitle.textContent = isLogin ? 'Login' : 'Register';
    submitBtn.textContent = isLogin ? 'Login' : 'Register';
    nameGroup.style.display = isLogin ? 'none' : 'block';
    toggleAuth.textContent = isLogin ? "Don't have an account? Register" : 'Already have an account? Login';
});

authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('emailInput').value;
    const password = document.getElementById('passwordInput').value;
    const name = document.getElementById('nameInput').value;

    const endpoint = isLogin ? '/login' : '/register';
    const payload = isLogin ? { email, password } : { name, email, password };

    try {
        const res = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (res.ok) {
            localStorage.setItem('userToken', data.token);
            localStorage.setItem('userInfo', JSON.stringify(data));
            alert(`Welcome ${data.name}! Redirecting to shop...`);
            window.location.href = 'index.html';
        } else {
            alert(data.message || 'Authentication failed');
        }
    } catch (err) {
        alert('Could not connect to backend server');
    }
});