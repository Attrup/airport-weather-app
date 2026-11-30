# airport-weather-app

Full stack weather app for fetching airport weather for pilots.

## Structure

- `backend/` – .NET Web API (`WeatherApp.Api`) and xUnit tests (`WeatherApp.Tests`)
- `frontend/` – Angular application

## Running

```bash
# Backend
cd backend && dotnet run --project WeatherApp.Api

# Frontend
cd frontend && npm install && npm start
```

## Build and test

```bash
cd backend && dotnet build && dotnet test
cd frontend && npm ci && npx ng build && npx ng test
```
