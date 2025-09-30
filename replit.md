# Level-up IA

Application web d'assistant virtuel intelligent et bienveillant créée par Richelieu Bonté.

## Vue d'ensemble

Level-up IA est une interface de chat moderne similaire à ChatGPT, conçue pour offrir un assistant personnel qui aide les utilisateurs à progresser dans leurs objectifs personnels, scolaires ou sportifs.

## Fonctionnalités actuelles

### Interface de chat
- Design moderne en dark mode avec accents violet/bleu (#667eea, #764ba2)
- Zone de chat centrale avec bulles de messages distinctes (utilisateur/IA)
- Animation de frappe "IA en train d'écrire..."
- Avatars pour l'utilisateur (👤) et l'IA (🚀)

### Modes d'entrée multi-modaux
- **Texte** : Zone de texte avec support Enter pour envoyer, Shift+Enter pour nouvelle ligne
- **Images** : Bouton pour uploader des images avec aperçu avant envoi
- **Fichiers** : Bouton pour joindre des fichiers (PDF, DOC, DOCX, TXT)
- **Vocal** : Bouton pour enregistrer des messages audio via le microphone

### Branding
- Logo "Level-up IA" dans l'en-tête avec icône fusée 🚀
- Footer : "Level-up IA - Powered by Richelieu Bonté"
- Message de bienvenue personnalisé

## Technologies utilisées

- **Frontend** : HTML5, CSS3, JavaScript vanilla
- **APIs navigateur** : MediaRecorder API pour l'enregistrement audio
- **Serveur** : Python HTTP server (port 5000)

## Architecture

### Fichiers principaux
- `index.html` : Structure de l'interface
- `style.css` : Styles dark mode avec animations
- `script.js` : Logique interactive (envoi messages, gestion fichiers, enregistrement audio)

### Fonctionnement
1. L'utilisateur peut saisir du texte ou joindre des fichiers/images/audio
2. Les fichiers sont prévisualisés avant l'envoi avec possibilité de suppression
3. L'envoi déclenche l'affichage du message utilisateur et une réponse simulée de l'IA
4. L'indicateur de frappe s'affiche pendant la "réflexion" de l'IA

## Prochaines étapes (roadmap)

1. ✅ Interface de chat basique avec multi-modal (FAIT)
2. 🔜 Intégration Firebase Authentication pour la gestion des utilisateurs
3. 🔜 Sauvegarde des conversations dans Firebase Database
4. 🔜 Connexion à l'API Gemini pour des réponses IA réelles
5. 🔜 Système de défis et objectifs quotidiens
6. 🔜 Notifications push
7. 🔜 Personnalisation (avatars, couleurs)

## État actuel

✅ Interface fonctionnelle et moderne
✅ Support multi-modal (texte, vocal, images, fichiers)
✅ Branding et identité visuelle en place
⏳ Backend IA à connecter (actuellement réponses simulées)

## Notes techniques

- Les réponses IA sont actuellement simulées (délai de 1.5s)
- L'enregistrement audio nécessite l'autorisation du microphone
- Les aperçus d'images utilisent URL.createObjectURL
- Responsive design avec breakpoint à 768px

Créé par Richelieu Bonté - 2025
