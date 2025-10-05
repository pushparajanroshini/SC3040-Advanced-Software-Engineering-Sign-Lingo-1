# SignLingo Backend API

A simplified FastAPI-based backend for the SignLingo ASL learning platform, designed to interface with Supabase and other external APIs.

## Project Structure

```
App/backend/
├── main.py              # Main FastAPI application with all endpoints
├── config.py            # Configuration and settings
├── database.py          # Supabase database client
├── requirements.txt     # Python dependencies
├── Dockerfile          # Docker configuration
├── docker-compose.yml  # Docker Compose setup with profiles
├── nginx.conf          # Nginx configuration (production)
├── start.sh            # General startup script
├── dev.sh              # Development startup script (Linux/Mac)
├── dev.bat             # Development startup script (Windows)
├── test_api.py         # API testing script
├── env.example         # Environment variables template
├── .gitignore          # Git ignore rules
└── README.md           # This file
```

## Features

- **Authentication**: JWT-based authentication with Supabase integration
- **User Management**: User registration, login, profile management
- **Learning System**: Lesson management, progress tracking, quizzes
- **Progress Tracking**: User statistics, achievements, leaderboards
- **CORS Support**: Configured for frontend integration
- **API Documentation**: Auto-generated Swagger/OpenAPI docs

## Quick Start

### Option 1: Docker (Recommended)

1. **Clone and navigate to backend directory:**
   ```bash
   cd App/backend
   ```

2. **Create environment file:**
   ```bash
   cp env.example .env
   ```

3. **Edit `.env` with your Supabase credentials:**
   ```env
   SUPABASE_URL=your_supabase_url_here
   SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key_here
   SUPABASE_JWT_SECRET=your_supabase_jwt_secret_here
   SECRET_KEY=your-secret-key-change-in-production
   ```

4. **Choose your Docker profile:**

   **Quick Development Start:**
   ```bash
   # Linux/Mac
   ./dev.sh
   
   # Windows
   dev.bat
   ```

   **Manual Docker Commands:**
   ```bash
   # Development (Direct Python, with hot reload)
   docker-compose --profile dev up --build
   
   # Production (with Nginx)
   docker-compose --profile production up --build
   ```

### Option 2: Local Development

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Set up environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

3. **Run the application:**
   ```bash
   python main.py
   # OR
   ./start.sh
   ```

## Docker Profiles

The docker-compose.yml includes two clear profiles:

- **`dev`** - Development profile with direct Python backend and hot reload
- **`production`** - Production profile with Nginx reverse proxy

### Profile Usage:

```bash
# Development with hot reload (recommended for local testing)
docker-compose --profile dev up --build

# Production with Nginx
docker-compose --profile production up --build
```

## Access Points

- **API**: http://localhost:8000
- **Documentation**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/health

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info

### Users
- `PUT /api/users/profile` - Update user profile

### Learning
- `GET /api/learning/lessons` - Get all lessons (with optional difficulty filter)
- `GET /api/learning/lessons/{lesson_id}` - Get specific lesson
- `POST /api/learning/lessons/{lesson_id}/complete` - Mark lesson complete

### Progress
- `GET /api/progress/stats` - Get progress statistics
- `GET /api/progress/achievements` - Get user achievements

## Database Integration

The application is designed to work with Supabase as the primary database. Key features:

- **Supabase Client**: Configured for both anonymous and admin operations
- **Authentication**: Integrated with Supabase Auth
- **Real-time**: Ready for Supabase real-time subscriptions
- **Storage**: Prepared for Supabase Storage integration

## Development

### Adding New Endpoints

1. Create new endpoint file in `app/api/v1/endpoints/`
2. Add router to `app/api/v1/api.py`
3. Update models in `app/models/` if needed

### Database Models

Models are defined in `app/models/` using Pydantic for validation and serialization.

### Security

- JWT tokens for API authentication
- Password hashing with bcrypt
- CORS configuration for frontend integration
- Environment-based configuration

## Deployment

### Environment Variables

Ensure all required environment variables are set in production:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_JWT_SECRET`
- `SECRET_KEY`
- `ALLOWED_ORIGINS`

### Production Considerations

- Use a production ASGI server like Gunicorn with Uvicorn workers
- Set up proper logging
- Configure reverse proxy (nginx)
- Use environment-specific configuration
- Set up monitoring and health checks

## Contributing

1. Follow the existing code structure
2. Add proper type hints
3. Include docstrings for new functions
4. Update this README for new features
5. Test all endpoints before submitting

## License

This project is part of the SignLingo ASL Learning Platform.
