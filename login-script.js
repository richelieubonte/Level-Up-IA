let user = null;
try {
    const raw = localStorage.getItem('user');
    user = raw ? JSON.parse(raw) : null;
} catch (e) {
    user = null;
}

if (user) {
    window.location.href = 'index.html';
}

const loginTab = document.getElementById('loginTab');
const signupTab = document.getElementById('signupTab');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');

loginTab.addEventListener('click', () => {
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
});

signupTab.addEventListener('click', () => {
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
    signupForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
});

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    localStorage.setItem('user', JSON.stringify({ email, name: 'Richelieu' }));
    window.location.href = 'index.html';
});

signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirm = document.getElementById('signupConfirm').value;
    
    if (password !== confirm) {
        alert('Les mots de passe ne correspondent pas');
        return;
    }
    
    localStorage.setItem('user', JSON.stringify({ email, name }));
    window.location.href = 'index.html';
});

document.querySelector('.social-btn.google').addEventListener('click', () => {
    localStorage.setItem('user', JSON.stringify({ email: 'user@gmail.com', name: 'Richelieu' }));
    window.location.href = 'index.html';
});
