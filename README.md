# Support Ticket System

A full-stack support ticket management system with AI-powered ticket classification using Django REST Framework backend and React frontend.

## Features

- **Ticket Management**: Create, view, and update support tickets
- **AI-Powered Classification**: Automatic category and priority suggestions using OpenAI API
- **Advanced Filtering**: Filter tickets by category, priority, status, and search functionality
- **Real-time Statistics**: Dashboard with aggregated ticket metrics
- **Containerized**: Fully containerized with Docker and Docker Compose

## Technology Stack

### Backend
- **Django 4.2.7**: Web framework
- **Django REST Framework 3.14.0**: API framework
- **PostgreSQL**: Database
- **OpenAI API**: AI-powered ticket classification

### Frontend
- **React 18**: Frontend framework
- **Axios**: HTTP client
- **CSS3**: Styling

### Infrastructure
- **Docker**: Containerization
- **Docker Compose**: Multi-container orchestration

## Quick Start

### Prerequisites
- Docker and Docker Compose installed
- OpenAI API key (for AI classification feature)

### Setup Instructions

1. **Clone and navigate to project:**
   ```bash
   cd support-ticket-system
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env and add your OpenAI API key:
   OPENAI_API_KEY=your_openai_api_key_here
   ```

3. **Run the application:**
   ```bash
   docker-compose up --build
   ```

4. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/api/

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/tickets/` | Create a new ticket |
| GET | `/api/tickets/` | List all tickets with filtering |
| PATCH | `/api/tickets/<id>/` | Update a ticket |
| GET | `/api/tickets/stats/` | Get aggregated statistics |
| POST | `/api/tickets/classify/` | Classify ticket description |

## Data Model

### Ticket Fields
- `title`: CharField (max 200 characters, required)
- `description`: TextField (required)
- `category`: CharField (billing, technical, account, general)
- `priority`: CharField (low, medium, high, critical)
- `status`: CharField (open, in_progress, resolved, closed)
- `created_at`: DateTimeField (auto-set)

## Design Decisions

### LLM Integration
- **OpenAI GPT-3.5-turbo**: Chosen for reliability and cost-effectiveness
- **Temperature 0.3**: Low temperature for consistent, predictable classifications
- **Graceful Degradation**: System works without API key, just without AI suggestions

### Architecture
- **Database-level Aggregation**: Statistics use Django ORM aggregate/annotate for performance
- **RESTful API Design**: Clean endpoints with proper HTTP status codes
- **Component-based Frontend**: Modular React components with clear separation of concerns

### Error Handling
- **API Failures**: Graceful fallbacks for LLM unavailability
- **User Feedback**: Clear error messages and loading states
- **Data Validation**: Both frontend and backend validation

## Project Structure

```
support-ticket-system/
├── backend/                 # Django backend
│   ├── settings.py         # Django configuration
│   └── tickets/            # Ticket app
│       ├── models.py       # Data models
│       ├── views.py        # API views
│       ├── serializers.py  # DRF serializers
│       └── services.py     # LLM integration
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/       # API service
│   │   └── App.js          # Main application
├── docker-compose.yml      # Container orchestration
├── Dockerfile             # Container definitions
└── requirements.txt       # Python dependencies
```

## Environment Variables

- `OPENAI_API_KEY`: Your OpenAI API key for AI classification
- `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_PORT`: Database configuration
- `REACT_APP_API_URL`: Frontend API URL configuration
