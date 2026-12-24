# CareerTrack – Campus Placement Management System

CareerTrack is a MERN-stack web application designed to simplify and streamline campus placement activities for students and placement officers.

It provides a centralized platform where students can explore placement opportunities, check eligibility, apply for jobs, track application progress and view interview schedules. Placement officers can manage placement drives, review applicants, update recruitment statuses and schedule interviews.

## Features

### Student Portal
- Student registration and secure login.
- Student profile management.
- View available placement drives.
- Check eligibility based on branch, graduation year, CGPA and active backlogs.
- Apply for eligible placement drives.
- Track application statuses.
- View published interview schedules.

### Admin / Placement Officer Portal
- Secure administrator login.
- Create and manage placement drives.
- Configure eligibility criteria.
- View registered student applicants.
- Update application statuses.
- Schedule and manage interview rounds.
- Publish interview details for students.

## Technology Stack

**Frontend**
- React.js
- React Router
- Axios
- CSS
- Lucide React
- Recharts
- Framer Motion

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

**Development Tools**
- Visual Studio Code
- Code0 AI Development Extension
- Postman
- Git and GitHub
- MongoDB Atlas

## System Architecture

CareerTrack follows a client-server architecture.

1. React frontend provides the student and administrator interfaces.
2. Axios communicates with the backend REST APIs.
3. Express.js handles application routes and business logic.
4. JWT middleware protects authenticated routes and administrator operations.
5. MongoDB stores user profiles, placement drives, applications and interview schedules.

## Project Structure

```text
CareerTrack/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── createAdmin.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account or MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd CareerTrack
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Create the administrator account using the project's admin setup script:

```bash
node createAdmin.js
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend URL shown in the terminal, usually:

```text
http://localhost:5173
```

## Main API Modules

| Module | Endpoint | Purpose |
|---|---|---|
| Authentication | `/api/auth` | Registration, login and profile |
| Placement Drives | `/api/placement-drives` | Create and view drives |
| Placement Applications | `/api/placement-applications` | Apply and manage applications |
| Interviews | `/api/interviews` | Schedule and view interviews |

## Security Features

- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected API routes.
- Role-based access control for administrators.
- Public registration restricted to student accounts.
- Environment variables for sensitive configuration.

## Testing and Verification

The following application workflows were manually verified during development:

- Student registration and login.
- Administrator login.
- Placement drive creation.
- Student application submission.
- Administrator applicant management.
- Application status updates.
- Interview scheduling by administrators.
- Interview schedule visibility in the student portal.

## AI-Assisted Development – Code0

Code0, an AI development extension in Visual Studio Code, was used as a development assistance tool.

Development activities included:

1. **Project structure:** Assistance with organizing frontend and backend modules.
2. **Backend development:** Assistance with API implementation and controller logic.
3. **Authentication:** Assistance with JWT authentication and role-based access control.
4. **Frontend development:** Assistance with React components, routing and API integration.
5. **Debugging:** Assistance in identifying and resolving development errors.

AI-generated suggestions were reviewed, modified where necessary and tested during implementation.

## Limitations and Future Enhancements

- Email notifications for placement and interview updates.
- Resume upload and management.
- Automated placement analytics and reports.
- Advanced search and filtering.
- Integration with external recruitment platforms.

## Author

Developed as a MERN Stack Technical Assessment Project.

**Project Name:** CareerTrack  
**Category:** Campus Placement Management System  
**Technology:** MERN Stack