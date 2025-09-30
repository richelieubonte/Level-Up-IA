# Fichier server.py
# -----------------------------------------------------------

import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from google import genai

# Initialisation de l'application Flask
app = Flask(__name__)
CORS(app) 

# --- SÉCURITÉ : Récupération de la clé API depuis les variables d'environnement (Secrets) ---
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    print("FATAL ERROR: GEMINI_API_KEY environment variable not set. Please add your key to Replit Secrets.")
    client = None
else:
    try:
        # Initialise le client Gemini
        client = genai.Client(api_key=GEMINI_API_KEY)
    except Exception as e:
        print(f"Error initializing Gemini client: {e}")
        client = None

# Fonction pour préparer le contenu (texte + fichiers) pour l'API Gemini
def prepare_contents(text_prompt, attached_files):
    if attached_files:
        # Si des fichiers sont attachés, on les mentionne dans le prompt
        file_names = ", ".join([f['name'] for f in attached_files])
        prompt = f"L'utilisateur a envoyé : '{text_prompt}'. Il a aussi attaché les fichiers suivants : {file_names}. Réponds en conséquence."
        return [prompt]
    else:
        return [text_prompt]

@app.route('/api/chat', methods=['POST'])
def chat_endpoint():
    if not client:
        return jsonify({"error": "Gemini Client non initialisé. Clé API manquante ou invalide sur le serveur."}), 500
        
    try:
        data = request.json
        user_message = data.get('message', '')
        attached_files = data.get('files', [])
    except Exception:
        return jsonify({"error": "Format de requête invalide."}), 400

    if not user_message and not attached_files:
        return jsonify({"error": "Aucun message ou fichier fourni."}), 400

    try:
        contents = prepare_contents(user_message, attached_files)
        
        # Appel à l'API Gemini
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=contents
        )
        
        return jsonify({'text': response.text})
        
    except Exception as e:
        print(f"Erreur lors de l'appel à l'API Gemini: {e}") 
        return jsonify({"error": "Une erreur interne est survenue lors de l'appel à l'IA. Vérifiez les logs du serveur."}), 500

if __name__ == '__main__':
    # Lance le serveur sur l'hôte et le port spécifiés
    app.run(host='0.0.0.0', port=5000)
# -----------------------------------------------------------