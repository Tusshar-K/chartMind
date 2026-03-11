# QueryDash

Conversational AI Business Intelligence dashboard generator.

## Setup Instructions

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env  # Add your ANTHROPIC_API_KEY
node seed.js           # Creates and seeds the database
npm run dev            # Starts backend on :3001

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev            # Starts frontend on :5173

# 3. Open http://localhost:5173
```

---

See full requirements in the project documentation.
