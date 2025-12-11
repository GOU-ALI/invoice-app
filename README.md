# Application de Facturation et PV

Application web complète pour la génération automatique de factures et PV de prestations, développée par l'Assistant IA Antigravity.

## Fonctionnalités

- **Gestion Clients**: Ajout, modification, suppression.
- **Génération PV/Facture**: Sélection visuelle des jours travaillés (Calendrier).
- **Documents**: Génération PDF (Facture) et DOCX (PV) instantanément.
- **Architecture**:
  - Backend: FastAPI (Python)
  - Frontend: Next.js (React)
  - Base de données: SQLite (persistant dans `./data`)

## Pré-requis

- Docker Desktop installé.

## Installation et Lancement

1. **Lancer l'application** :
   ```bash
   docker-compose up --build
   ```
   *La première fois, cela peut prendre quelques minutes pour construire les images.*

2. **Accéder à l'application** :
   - Frontend (Interface) : [http://localhost:3000](http://localhost:3000)
   - Backend (API Docs) : [http://localhost:8000/docs](http://localhost:8000/docs)

3. **Utilisation** :
   1. Allez sur **Clients** et ajoutez votre premier client.
   2. Allez sur **Nouveau Rapport** (l'icône +).
   3. Sélectionnez le client, le mois et l'année.
   4. Cliquez sur les jours travaillés dans le calendrier.
   5. Entrez votre Taux Journalier (ex: 3000).
   6. Cliquez sur **Générer**.
   7. Téléchargez vos documents !

## Structure des Dossiers

- `backend/`: Code API Python.
- `frontend/`: Code Interface React/Next.js.
- `data/`: Dossier où sont stockés la base de données (`invoice_app.db`) et les documents générés (`exports/`). *Ce dossier est persistant.*

## Personnalisation

- **Template PV** : Un fichier `templates/pv_template.docx` sera généré automatiquement / utilisé dans le backend. Vous pouvez remplacer la logique dans `backend/app/services/doc_gen.py` pour un template plus complexe.
- **Infos Entreprise** : Modifiez les constantes dans `backend/app/services/doc_gen.py` pour mettre vos propres informations (Nom, ICE, Patente).
