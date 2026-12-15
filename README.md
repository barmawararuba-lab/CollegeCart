# CollegeCart

## Backend CORS configuration

The backend reads the comma-separated `COLLEGECART_CORS_ALLOWED_ORIGINS` environment variable to allow browser frontend origins. For local development, if the variable is unset, the defaults are `http://localhost:5173`, `http://127.0.0.1:5173`, `http://localhost:5174`, and `http://127.0.0.1:5174`. Set the variable to the exact origin or comma-separated origins used by the deployment, for example `https://frontend.example`; do not include URL paths or a wildcard. Credentials remain enabled and wildcard origins are rejected.
