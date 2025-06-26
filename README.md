# WeatherHealth API

A health-focused weather application that provides personalized weather alerts based on user's respiratory conditions.

## Features

- User authentication (register, login, refresh token)
- Health profile management
- Location-based services
- Personalized weather and health alerts
- Daily health forecast dashboard
- Health recommendations based on weather conditions
- Notifications and reminders
- Emergency contacts and SOS features

## Tech Stack

- Node.js with Express.js
- MongoDB for database
- JWT for authentication
- Swagger for API documentation
- ES6/ES7 JavaScript features

## Getting Started

### Prerequisites

- Node.js (v14 or later)
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone https://github.com/yourusername/weatherhealth.git
cd weatherhealth
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp src/.env.example .env
```
Edit the `.env` file with your configuration.

4. Start the development server
```bash
npm run dev
```

5. Access the application
- API: `http://localhost:5000/api/v1`
- Swagger Documentation: `http://localhost:5000/api-docs`

## API Documentation

Swagger documentation is available at `/api-docs` endpoint when the server is running.

## Project Structure

```
├── src/
│   ├── config/         # Configuration files
│   ├── controllers/    # Request handlers
│   ├── middleware/     # Custom middleware
│   ├── models/         # Mongoose models
│   ├── routes/         # Express routes
│   ├── services/       # Business logic
│   ├── utils/          # Utility functions
│   └── server.js       # Main application file
├── .env                # Environment variables
├── .env.example        # Example environment variables
└── package.json        # Project dependencies
```

## License

This project is licensed under the MIT License - see the LICENSE file for details.
# weather-health
