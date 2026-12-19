# Souffle

Méditations guidées matin / soir en 3, 10 ou 20 min, assemblées au hasard à chaque séance.

- `content.json` : tous les textes (ajoute des variantes ici pour plus de variété).
- `compose.js` : assemble une séance selon la pratique choisie (scan du corps, respiration,
  visualisation, bienveillance, pleine conscience, réflexion, ou au hasard) et ajuste les silences
  pour tenir la durée. `PLANS` dit quels blocs de `content.json` composent chaque pratique.
- `index.html` : l'app. Lancer : `python -m http.server 8124` puis http://localhost:8124
- `generer_audio.py` : voix VoiceStudio. Lancer VoiceStudio, créer un profil de voix, puis
  `python generer_audio.py --voice "NomDuProfil" --nom "Nom affiché"`. À refaire pour chaque voix :
  elles s'ajoutent à `audio/manifest.json` et apparaissent en tête de la liste « Voix ».
  Les fichiers déjà présents sont sautés (`--force` pour tout refaire, `--speed` pour le débit, 0.85 par défaut,
  `--steps` pour la qualité, 32 par défaut, 16 va deux fois plus vite).
  Pour que la voix ne change pas d'une phrase à l'autre, verrouiller le profil sur une prise
  (bouton « lock » de VoiceStudio) : chaque phrase est alors clonée depuis cette prise.
  VoiceStudio 0.5.7 coupe le texte de la prise à 100 caractères en verrouillant, ce qui donne
  des phrases inintelligibles : remettre le texte entier avec
  `PUT /profiles/<id>` et `{"ref_text": "..."}` avant de générer.
  Sans audio, l'app utilise la voix du navigateur.
- `audio/` : voix inventées Velours, Aube et Ancre. Générées avec OmniVoice, sous licence non
  commerciale : usage personnel uniquement.
- `node test.js` : vérifie que chaque combinaison tient sa durée.
