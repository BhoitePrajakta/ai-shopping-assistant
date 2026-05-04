# AI Shopping Assistant 🛒

An intelligent shopping assistant powered by Generative AI that provides personalized product recommendations, natural language product search, and conversational shopping experience.

## Features

- **Conversational Product Search**: Ask questions in natural language to find products
- **Personalized Recommendations**: AI-powered recommendations based on user preferences
- **Smart Cart Suggestions**: AI suggests complementary products
- **Price Comparison**: Automated price comparison across categories
- **RAG-Powered Product Knowledge**: Vector store for accurate product information retrieval

## Tech Stack

### Backend
- Python 3.11+ / FastAPI
- LangChain & LangGraph (AI Agents)
- Azure OpenAI GPT-4o
- FAISS (Vector Store)
- Pydantic

### Frontend
- React 18 / Next.js 14
- JavaScript (No TypeScript)
- Tailwind CSS
- Dark/Light Theme Toggle

## Getting Started

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your API keys
python main.py
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat` | Send message to shopping assistant |
| GET | `/api/products/search?q=` | Search products |
| GET | `/api/products/{id}` | Get product details |
| POST | `/api/cart/suggest` | Get AI suggestions for cart |
| GET | `/api/recommendations` | Get recommendations |

## Environment Variables

See `.env.example` for required configuration.

## License

MIT License
