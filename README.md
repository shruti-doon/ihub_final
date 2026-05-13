# BreastCare AI Companion

BreastCare AI is a comprehensive mobile application designed to empower women with breast health awareness, risk assessment, and evidence-based information. The project features a React Native (Expo) mobile application and a FastAPI backend powered by a RAG (Retrieval-Augmented Generation) pipeline.

##  Features

- **Personalized Risk Assessment**: Guided questionnaires to evaluate breast cancer risk based on clinical factors.
- **AI-Powered Chatbot**: A specialized medical chatbot using RAG to provide accurate, source-backed health information.
- **Self-Examination Guide**: Step-by-step instructions and tracking for monthly self-exams.
- **Secure Authentication**: OTP-based login and local authentication (biometrics).
- **Health Dashboard**: Overview of recent assessments and health trends.

##  Tech Stack

### Frontend (Mobile)
- **Framework**: React Native with [Expo](https://expo.dev/)
- **Navigation**: React Navigation (Stack & Tabs)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Styling**: Native components with custom design system
- **API Client**: Axios
- **Language**: TypeScript

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
- **LLM Integration**: Groq SDK
- **Vector Database**: Pinecone
- **Embeddings**: Sentence-Transformers
- **Pipeline**: Custom RAG implementation for medical knowledge retrieval

---

## Project Structure

```text
ihub_final/
├── assets/             # Images and static assets
├── backend/            # FastAPI backend service
│   ├── evaluation/     # RAG vs LLM comparison scripts
│   ├── rag/            # Retrieval-Augmented Generation logic
│   ├── routes/         # API endpoints (Auth, Chat, etc.)
│   └── main.py         # Backend entry point
├── src/                # React Native source code
│   ├── components/     # Reusable UI components
│   ├── navigation/     # App routing logic
│   ├── screens/        # Screen components (Home, Assessment, Chat)
│   ├── services/       # API and external integrations
│   ├── store/          # Zustand state stores
│   └── utils/          # Helper functions and validators
├── App.tsx             # Main App entry point
└── package.json        # Frontend dependencies
```

---

## 🚦 Getting Started

### Prerequisites
- Node.js (v18+)
- Python 3.10+
- Expo Go app on your mobile device (to test)

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```
Create a `.env` file in the `backend` directory:
```env
GROQ_API_KEY=your_key
PINECONE_API_KEY=your_key
PINECONE_ENVIRONMENT=your_env
```
Run the backend:
```bash
uvicorn main:app --reload
```

### 2. Frontend Setup
```bash
# Return to root directory
cd ..
npm install
```
Start the Expo development server:
```bash
npx expo start
```
Scan the QR code with your **Expo Go** app (Android) or **Camera app** (iOS).

---

