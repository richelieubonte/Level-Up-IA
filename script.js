let user = null;
try {
    const raw = localStorage.getItem('user');
    user = raw ? JSON.parse(raw) : null;
} catch (e) {
    user = null;
}

// Vérification de l'authentification
if (!user) {
    window.location.href = 'login.html';
}

const chatContainer = document.getElementById('chatContainer');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const voiceBtn = document.getElementById('voiceBtn');
const imageBtn = document.getElementById('imageBtn');
const attachBtn = document.getElementById('attachBtn');
const imageInput = document.getElementById('imageInput');
const fileInput = document.getElementById('fileInput');
const filePreview = document.getElementById('filePreview');
const menuBtn = document.getElementById('menuBtn');
const sidebar = document.getElementById('sidebar');
const closeSidebar = document.getElementById('closeSidebar');
const logoutBtn = document.getElementById('logoutBtn');

let attachedFiles = [];
let isRecording = false;
let mediaRecorder = null;
let audioChunks = [];

// --- INITIALISATION DE L'UTILISATEUR ET DU THÈME ---
if (user) {
    const userName = document.getElementById('userName');
    const userEmail = document.getElementById('userEmail');
    if (userName) {
        userName.textContent = user.name || 'Utilisateur';
    }
    if (userEmail) {
        userEmail.textContent = user.email || 'email@example.com';
    }
}

const savedColor = localStorage.getItem('accentColor');
if (savedColor) {
    document.documentElement.style.setProperty('--accent-color-start', savedColor.split(',')[0]);
    document.documentElement.style.setProperty('--accent-color-end', savedColor.split(',')[1]);
}

// --- LOGIQUE DE L'INTERFACE UTILISATEUR ---

messageInput.addEventListener('input', () => {
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + 'px';
    updateSendButton();
});

function updateSendButton() {
    if (messageInput.value.trim() !== '' || attachedFiles.length > 0) {
        sendBtn.classList.add('active');
        sendBtn.disabled = false;
    } else {
        sendBtn.classList.remove('active');
        sendBtn.disabled = true;
    }
}

sendBtn.addEventListener('click', handleUserInput);
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (sendBtn.classList.contains('active')) {
            handleUserInput();
        }
    }
});

// --- GESTION DES FICHIERS ---

imageBtn.addEventListener('click', () => imageInput.click());
attachBtn.addEventListener('click', () => fileInput.click());

imageInput.addEventListener('change', (e) => handleFileSelection(e.target.files));
fileInput.addEventListener('change', (e) => handleFileSelection(e.target.files));

function handleFileSelection(files) {
    Array.from(files).forEach(file => {
        if (!attachedFiles.some(f => f.name === file.name && f.size === file.size)) {
            attachedFiles.push(file);
            renderFilePreview();
        }
    });
    // Réinitialise l'input pour permettre de re-sélectionner le même fichier
    imageInput.value = '';
    fileInput.value = '';
    updateSendButton();
}

function renderFilePreview() {
    filePreview.innerHTML = '';
    attachedFiles.forEach((file, index) => {
        const item = document.createElement('div');
        item.className = 'preview-item';

        let icon = '';
        let url = '';

        if (file.type.startsWith('image/')) {
            url = URL.createObjectURL(file);
            icon = `<img src="${url}" alt="Image preview">`;
        } else if (file.type === 'application/pdf') {
            icon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;
        } else {
            icon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>`;
        }

        item.innerHTML = `
            ${icon}
            <span class="file-name">${file.name.substring(0, 15)}...</span>
            <button class="preview-remove" data-index="${index}">×</button>
        `;

        item.querySelector('.preview-remove').addEventListener('click', () => removeFile(index));
        filePreview.appendChild(item);
    });
}

function removeFile(index) {
    if (attachedFiles[index] && attachedFiles[index].type.startsWith('image/')) {
        URL.revokeObjectURL(URL.createObjectURL(attachedFiles[index]));
    }
    attachedFiles.splice(index, 1);
    renderFilePreview();
    updateSendButton();
}

// --- LOGIQUE DE L'ENREGISTREMENT VOCAL ---

voiceBtn.addEventListener('click', toggleVoiceRecording);

async function toggleVoiceRecording() {
    if (isRecording) {
        // Stop recording
        mediaRecorder.stop();
        isRecording = false;
        voiceBtn.classList.remove('recording');
        // Traiter l'audio (sera géré dans mediaRecorder.onstop)
    } else {
        // Start recording
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorder = new MediaRecorder(stream);
            audioChunks = [];

            mediaRecorder.ondataavailable = (e) => {
                audioChunks.push(e.data);
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
                const audioFile = new File([audioBlob], `voice_memo_${Date.now()}.webm`, { type: 'audio/webm' });
                
                // Attacher le fichier audio comme n'importe quel autre fichier
                attachedFiles.push(audioFile);
                renderFilePreview();
                updateSendButton();
            };

            mediaRecorder.start();
            isRecording = true;
            voiceBtn.classList.add('recording');
        } catch (error) {
            console.error('Erreur d\'accès au microphone:', error);
            alert("Impossible d'accéder au microphone. Veuillez vérifier les permissions.");
        }
    }
}

// --- LOGIQUE DE CONVERSATION (CORRECTION CRUCIALE ICI) ---

// Fonction pour envoyer le message au serveur Python (sûr)
async function sendToAiAndGetResponse(userMessage) {
    // CORRECTION : Utilise un chemin relatif pour Replit (pas localhost:5000)
    const AI_ENDPOINT = '/api/chat'; 
    
    try {
        const response = await fetch(AI_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            // Envoie le message et la liste des noms de fichiers
            body: JSON.stringify({ 
                message: userMessage, 
                files: attachedFiles.map(f => ({ name: f.name, type: f.type })) 
            })
        });

        if (!response.ok) {
            // Si le serveur a répondu (mais avec une erreur 4xx ou 5xx)
            const errorData = await response.json().catch(() => ({ error: 'Réponse serveur illisible.' }));
            throw new Error(`Erreur du serveur Python (${response.status}): ${errorData.error || 'Erreur inconnue'}`);
        }

        const data = await response.json();
        return data.text; // Retourne la vraie réponse de Gemini

    } catch (error) {
        console.error('Erreur lors de l\'appel à l\'API:', error);
        // Message d'erreur plus détaillé pour l'utilisateur
        return "❌ **Erreur de connexion !** Vérifiez que votre serveur Python (`server.py`) est bien lancé dans le terminal de Replit.";
    }
}


async function handleUserInput() {
    let text = messageInput.value.trim();
    
    if (isRecording) return; 

    if (text === '' && attachedFiles.length === 0) {
        return; 
    }

    // 1. Afficher le message utilisateur et la prévisualisation
    appendMessage('user', text, attachedFiles);

    // 2. Vider l'entrée et la liste des fichiers
    messageInput.value = '';
    messageInput.style.height = '24px';
    attachedFiles = []; 
    filePreview.innerHTML = '';
    updateSendButton();
    
    // 3. Afficher l'indicateur de frappe
    showTypingIndicator();
    
    // 4. Appel sécurisé à l'IA (via le backend Python)
    const aiResponse = await sendToAiAndGetResponse(text);
    
    // 5. Retirer l'indicateur et afficher la réponse de l'IA
    removeTypingIndicator();
    appendMessage('ai', aiResponse);

    // 6. Fait défiler jusqu'au dernier message
    chatContainer.scrollTop = chatContainer.scrollHeight;
}


// --- FONCTIONS D'AFFICHAGE ET UTILITAIRES ---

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

if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    });
}

function appendMessage(sender, text, files = []) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message-bubble ${sender}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = sender === 'user' ? (user ? user.name.charAt(0) : '👤') : '🚀';
    
    const content = document.createElement('div');
    content.className = 'message-content';

    if (files.length > 0) {
        const fileContainer = document.createElement('div');
        fileContainer.className = 'file-container';
        
        files.forEach(file => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            
            let iconHtml = '';
            if (file.type.startsWith('image/')) {
                // Pour afficher l'image envoyée
                const url = URL.createObjectURL(file);
                fileItem.classList.add('image-file');
                iconHtml = `<img src="${url}" alt="Attachment">`;
            } else {
                // Pour les autres types de fichiers
                iconHtml = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>`;
                fileItem.classList.add('doc-file');
            }
            
            const fileNameSpan = document.createElement('span');
            fileNameSpan.textContent = file.name;
            
            fileItem.innerHTML = iconHtml;
            fileItem.appendChild(fileNameSpan);
            fileContainer.appendChild(fileItem);
        });
        content.appendChild(fileContainer);
    }
    
    if (text) {
        const textNode = document.createElement('p');
        textNode.innerHTML = text.replace(/\n/g, '<br>'); // Supporte les sauts de ligne
        content.appendChild(textNode);
    }
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'typing-indicator';
    typingDiv.id = 'typingIndicator';
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="20" width="8" height="16" rx="2" fill="white" opacity="0.6"/>
            <rect x="16" y="12" width="8" height="24" rx="2" fill="white" opacity="0.8"/>
            <rect x="28" y="4" width="8" height="32" rx="2" fill="white"/>
            <path d="M20 8L24 4L28 8" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    `;
    typingDiv.appendChild(avatar);
    
    const content = document.createElement('div');
    content.className = 'message-content';
    content.innerHTML = `
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
    `;
    typingDiv.appendChild(content);
    
    chatContainer.appendChild(typingDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}