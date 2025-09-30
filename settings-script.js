let user = null;
try {
    const raw = localStorage.getItem('user');
    user = raw ? JSON.parse(raw) : null;
} catch (e) {
    user = null;
}

if (!user) {
    window.location.href = 'login.html';
}

const menuBtn = document.getElementById('menuBtn');
const sidebar = document.getElementById('sidebar');
const closeSidebar = document.getElementById('closeSidebar');
const logoutBtn = document.getElementById('logoutBtn');

const userNameInput = document.getElementById('userNameInput');
const userEmailInput = document.getElementById('userEmailInput');
const saveProfileBtn = document.getElementById('saveProfileBtn');

const colorOptions = document.querySelectorAll('.color-option');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const deleteAccountBtn = document.getElementById('deleteAccountBtn');

if (user) {
    const userName = document.getElementById('userName');
    const userEmail = document.getElementById('userEmail');
    if (userName) {
        userName.textContent = user.name || 'Utilisateur';
    }
    if (userEmail) {
        userEmail.textContent = user.email || 'email@example.com';
    }
    
    if (userNameInput) {
        userNameInput.value = user.name || '';
    }
    
    if (userEmailInput) {
        userEmailInput.value = user.email || '';
    }
}

if (menuBtn && sidebar) {
    menuBtn.addEventListener('click', () => {
        sidebar.classList.add('active');
    });
}

if (closeSidebar && sidebar) {
    closeSidebar.addEventListener('click', () => {
        sidebar.classList.remove('active');
    });
}

if (sidebar) {
    sidebar.addEventListener('click', (e) => {
        if (e.target === sidebar) {
            sidebar.classList.remove('active');
        }
    });
}

if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    });
}

if (saveProfileBtn) {
    saveProfileBtn.addEventListener('click', () => {
    const updatedUser = {
        ...user,
        name: userNameInput.value,
        email: userEmailInput.value
    };
    
    localStorage.setItem('user', JSON.stringify(updatedUser));
    
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        z-index: 2000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = 'Profil mis à jour avec succès !';
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
    });
}

colorOptions.forEach(option => {
    option.addEventListener('click', () => {
        colorOptions.forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');
        
        const color = option.dataset.color;
        localStorage.setItem('accentColor', color);
        
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            z-index: 2000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = 'Couleur d\'accent mise à jour !';
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    });
});

if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
        if (confirm('Êtes-vous sûr de vouloir effacer tout l\'historique ? Cette action est irréversible.')) {
            alert('Historique effacé avec succès !');
        }
    });
}

if (deleteAccountBtn) {
    deleteAccountBtn.addEventListener('click', () => {
        if (confirm('Êtes-vous VRAIMENT sûr de vouloir supprimer votre compte ? Cette action est IRRÉVERSIBLE et supprimera toutes vos données.')) {
            localStorage.removeItem('user');
            alert('Compte supprimé. Nous sommes tristes de vous voir partir.');
            window.location.href = 'login.html';
        }
    });
}

const savedColor = localStorage.getItem('accentColor');
if (savedColor) {
    const activeOption = document.querySelector(`[data-color="${savedColor}"]`);
    if (activeOption) {
        colorOptions.forEach(opt => opt.classList.remove('active'));
        activeOption.classList.add('active');
    }
}
