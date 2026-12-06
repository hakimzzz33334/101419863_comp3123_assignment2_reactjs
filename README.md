# PeopleHub — Employee Management System

COMP 3123 | Assignment 2 | Student ID: 101419863

## About the project

PeopleHub is a MERN stack application for managing employee records. The project extends the secured REST API from Assignment 1 with a React interface, department and position search, and employee profile photos.

Each account has its own employee directory. Users can register, log in, add employees, view their information, make changes and remove records. Employee information is stored in MongoDB and accessed through the Express API.

## Technology stack

- **Frontend:** React, Vite, Bootstrap, custom CSS, Lucide React, React Router and Axios.
- **Backend:** Node.js, Express, Mongoose, express-validator, bcryptjs, JWT and Multer.
- **Database:** MongoDB (`comp3123_assignment2`).
- **Security and logging:** Helmet, CORS, express-rate-limit, Winston and Morgan.
- **Deployment:** Docker Compose and Nginx.
- **API testing:** Postman.

## Application architecture

```text
React interface
      |
      | Axios / REST API / Bearer token
      v
Express server ----> Profile photos and logs
      |
      | Mongoose
      v
MongoDB <---------- Mongo Express
```

The frontend has no direct database connection. All employee requests pass through the backend, where authentication, validation and ownership checks take place. Mongo Express is a separate database administration service.

## Repository structure

```text
101419863_comp3123_assignment2_reactjs/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── validators/
│   ├── postman/
│   ├── server.js
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── auth/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .env.example
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## Running the application

The project supports local development and Docker Compose. Local development requires Node.js 22.12 or later, npm and an available MongoDB instance.

```bash
git clone https://github.com/USERNAME/101419863_comp3123_assignment2_reactjs.git
cd 101419863_comp3123_assignment2_reactjs
```

`USERNAME` represents the GitHub repository owner's username.

### Configuration

Local configuration is stored in `.env` files based on the provided `.env.example` templates. The actual environment files are private.

**Backend (`backend/.env`)**

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/comp3123_assignment2
JWT_SECRET=<private-generated-secret>
JWT_EXPIRES_IN=1h
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:5173
```

**Frontend (`frontend/.env`)**

```env
VITE_API_URL=http://localhost:5000/api/v1
```

**Docker configuration (`.env` in the root directory)**

```env
ADMIN_USERNAME=admin
ADMIN_PASSWORD=<private-password>
```

| Variable | Description |
|---|---|
| `PORT` | Backend HTTP port |
| `NODE_ENV` | Development or production mode |
| `MONGODB_URI` | Database connection URI |
| `JWT_SECRET` | Private token signing key |
| `JWT_EXPIRES_IN` | Token expiry duration |
| `LOG_LEVEL` | Application logging level |
| `CORS_ORIGIN` | Permitted frontend address |
| `VITE_API_URL` | API address used by Axios |
| `ADMIN_USERNAME` | Mongo Express account name |
| `ADMIN_PASSWORD` | Mongo Express account password |

A MongoDB Atlas URI can also be used for local development. Frontend variables contain public configuration only.

### Local development

Backend terminal:

```bash
cd backend
npm ci
npm run dev
```

Frontend terminal (from the repository root):

```bash
cd frontend
npm ci
npm run dev
```

The local interface runs at `http://localhost:5173` and the API runs at `http://localhost:5000`.

### Docker Compose

The container configuration consists of four services: MongoDB, Mongo Express, the Express backend and the React frontend. With the root and backend environment files configured and the required ports available, the startup command is:

```bash
docker compose up --build
```

| Service | Address |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:5000 |
| Mongo Express | http://localhost:8081 |
| MongoDB | mongo:27017 (internal only) |

Compose uses `mongodb://mongo:27017/comp3123_assignment2` and sets the backend CORS origin to `http://localhost:3000`. Nginx serves the compiled React application with fallback routing for React Router.

Database records, uploaded pictures and application logs use the named volumes `peoplehub-db`, `peoplehub-images` and `peoplehub-logs`. MongoDB has no published host port. The container database is separate from the local or Atlas database.

## REST API

| Method | Endpoint | Status |
|---|---|---:|
| POST | `/api/v1/user/signup` | 201 |
| POST | `/api/v1/user/login` | 200 |
| GET | `/api/v1/emp/employees` | 200 |
| POST | `/api/v1/emp/employees` | 201 |
| GET | `/api/v1/emp/employees/search` | 200 |
| GET | `/api/v1/emp/employees/:eid` | 200 |
| PUT | `/api/v1/emp/employees/:eid` | 200 |
| DELETE | `/api/v1/emp/employees?eid=ID` | 204 |
| GET | `/health` | 200 when healthy |

All employee endpoints require `Authorization: Bearer <token>`. Employee results are returned in the `data` property. A successful DELETE returns an empty response body.

### Employee data

An example employee record without a picture:

```json
{
  "first_name": "Jordan",
  "last_name": "Lee",
  "email": "jordan@example.com",
  "department": "Operations",
  "position": "Coordinator",
  "salary": 65000,
  "date_of_joining": "2026-10-01"
}
```

### Search and photos

The search API supports either department, position or both:

```http
GET /api/v1/emp/employees/search?department=Operations&position=Coordinator
```

Search uses case-insensitive partial matching. Input is validated and regular expression characters are escaped. Both filters must match when supplied together. The query includes the authenticated owner's ID, and an unsuccessful search returns an empty array with status 200.

Employee POST and PUT requests support JSON and multipart form data. The React form uses `FormData` with the seven employee fields and an optional `profile_picture` file. JPEG, PNG and WebP files up to 2 MB are accepted, subject to MIME type and basic signature checks. Random filenames are generated by the backend. MongoDB stores the picture path rather than binary image data. Existing photos are retained when no replacement is supplied; replaced or deleted photos are cleaned up where possible.

## Authentication and security
Signup stores a bcryptjs password hash rather than the original password. Login accepts either an email address or username and returns a JWT in `data.token`. The React session provider stores the token and account details in localStorage. Axios includes the token in protected requests, and a protected request returning 401 clears the session and redirects to login.

Employee ownership is represented by the `user` ObjectId in the Employee model. The intended ownership filter combines the authenticated user's ID with the employee ID for individual record operations. List and search operations filter by the owner. Missing or inaccessible records return 404.

The backend retains Helmet, restricted CORS, authentication and API rate limiting, express-validator input checks and centralized JSON error handling. The static uploads route uses a compatible cross-origin resource policy for image display. Generated upload names avoid using client-supplied filenames. Server errors, invalid input, duplicate records, invalid sessions and rate limits are handled in the interface without displaying stack traces.

## Frontend

| Route | Component |
|---|---|
| `/login` | Login |
| `/signup` | Signup |
| `/employees` | Directory |
| `/employees/add` | AddEmployee |
| `/employees/:id` | EmployeeProfile |
| `/employees/:id/edit` | EditEmployee |
| `*` | Not Found |

`SessionProvider` manages authentication state and `RequireSession` guards employee routes. `Workspace` contains navigation and logout. `EmployeeEditor` is shared between the add and edit pages. API communication is separated into `services/http.js` and `services/employeeService.js`.

The interface includes directory statistics, search controls, employee thumbnails, picture previews, delete confirmation, responsive forms and feedback for loading, empty and failed requests. Salary values are displayed in CAD.

## Logging and health

Application logs are stored in `backend/logs/`, including `combined.log` and `error.log`. Request logging captures request metadata rather than passwords or authorization headers. Environment secrets and generated logs are private.

The health endpoint is available at `http://localhost:5000/health` and returns the service name, timestamp and database connection state. A connected database returns 200; a disconnected database returns 503. Docker Compose uses this endpoint for the backend health check.

## Testing

The API collection is stored in `backend/postman/101419863_COMP3123_Assignment2.postman_collection.json`. It can be imported into Postman with the backend running. Authentication requests establish the JWT variables used by protected requests. Upload requests require local image files.

The collection covers registration, login, CRUD, search, valid and invalid uploads, ownership isolation, invalid tokens, validation and rate limiting. Basic signup, login and employee operations were reported working in the local React application.

