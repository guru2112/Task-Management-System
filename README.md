

# Task Management System

This is a full-featured task management system built with Next.js, TypeScript, and MongoDB. It supports user authentication, task creation, file uploads, and admin/user dashboards.


## Project Structure Overview

```
task-management-system/
│
├── app/                       # Main Next.js app directory
│   ├── api/                   # API route handlers
│   │   ├── auth/              # Authentication endpoints
│   │   │   ├── forgot-password/route.ts      # Handle forgot password requests
│   │   │   ├── google/        # Google OAuth endpoints
│   │   │   │   ├── route.ts   # Google login
│   │   │   │   └── callback/route.ts # Google OAuth callback
│   │   │   ├── login/route.ts         # Login endpoint
│   │   │   ├── logout/route.ts        # Logout endpoint
│   │   │   ├── me/route.ts            # Get current user info
│   │   │   ├── register/route.ts      # Registration endpoint
│   │   │   ├── reset-password/route.ts# Password reset endpoint
│   │   ├── files/            # File-related endpoints
│   │   │   └── [id]/route.ts # Get file by ID
│   │   ├── tasks/            # Task-related endpoints
│   │   │   ├── route.ts      # Get/create tasks
│   │   │   ├── [id]/         # Task-specific endpoints
│   │   │   │   ├── route.ts  # Get/update/delete a task
│   │   │   │   ├── files/    # File endpoints for a task
│   │   │   │   │   └── [fileId]/route.ts # Get file for a task
│   │   │   │   └── upload/route.ts # Upload files to a task
│   │   ├── users/            # User-related endpoints
│   │   │   ├── route.ts      # Get/create users
│   │   │   └── [id]/route.ts # Get/update/delete user by ID
│   ├── dashboard/page.tsx    # Dashboard page for authenticated users
│   ├── forgot-password/page.tsx # Forgot password page
│   ├── login/page.tsx        # Login page
│   ├── register/page.tsx     # Registration page
│   ├── reset-password/page.tsx # Password reset page
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Main layout component
│   └── page.tsx              # Home page
│
├── components/               # Reusable React components
│   ├── Button.tsx            # Custom button component
│   ├── CategoryCard.tsx      # Task category card
│   ├── CreateTaskModal.tsx   # Modal for creating tasks
│   ├── Divider.tsx           # Divider UI element
│   ├── FeatureCard.tsx       # Feature card for landing page
│   ├── Features.tsx          # Features section
│   ├── FileUpload.tsx        # File upload component
│   ├── Footer.tsx            # Footer component
│   ├── GoogleButton.tsx      # Google OAuth button
│   ├── Header.tsx            # Header/navigation bar
│   ├── Hero.tsx              # Hero section for landing page
│   ├── HowItWorks.tsx        # How it works section
│   ├── InputField.tsx        # Input field component
│   ├── TaskCard.tsx          # Task card component
│   ├── TaskSubmissionModal.tsx # Modal for submitting tasks
│   ├── TechStack.tsx         # Tech stack display
│
├── lib/                      # Utility libraries
│   ├── auth.ts               # Authentication helpers
│   ├── db.ts                 # Database connection logic
│   ├── email.ts              # Email sending utilities
│   ├── mongoose.d.ts         # Mongoose type definitions
│   ├── taskCategories.ts     # Task category definitions
│
├── models/                   # Mongoose models
│   ├── Admin.ts              # Admin schema/model
│   ├── Task.ts               # Task schema/model
│   ├── User.ts               # User schema/model
│
├── public/                   # Static assets (images, etc.)
│
├── middleware/               # Custom middleware
│   └── middleware.ts         # Main middleware logic for authentication/redirects
│
├── eslint.config.mjs         # ESLint configuration
├── next.config.ts            # Next.js configuration
├── package.json              # Project dependencies and scripts
├── postcss.config.mjs        # PostCSS configuration
├── tsconfig.json             # TypeScript configuration
├── requirements.txt          # Manual install requirements
└── README.md                 # Project documentation
```

### Detailed Folder & File Descriptions

- **app/**: Contains all Next.js pages and API routes. Subfolders are organized by feature (auth, tasks, users, files). Each page (e.g., login, register, dashboard) has its own folder and file for modularity.
  - **api/**: All backend API endpoints, grouped by feature. Each endpoint is a route handler for authentication, tasks, users, and files.
  - **dashboard/**: The main dashboard page for logged-in users.
  - **login/**, **register/**, **forgot-password/**, **reset-password/**: Pages for authentication flows.
  - **globals.css**: Global CSS styles for the app.
  - **layout.tsx**: Main layout wrapper for all pages.
  - **page.tsx**: Home page of the application.

- **components/**: Reusable React components for UI and functionality. Each file is a self-contained component (e.g., Button, Header, TaskCard, FileUpload, etc.).

- **lib/**: Utility functions and helpers for authentication, database connection, email sending, and task categories.

- **models/**: Mongoose schemas/models for Admin, Task, and User collections in MongoDB.

- **middleware/**: Custom middleware for authentication and route protection. The main logic is in `middleware.ts`.

- **public/**: Static files and assets (images, icons, etc.) served directly by Next.js.

- **eslint.config.mjs**: ESLint configuration for code linting.

- **next.config.ts**: Next.js configuration file.

- **package.json**: Project dependencies and npm scripts.

- **postcss.config.mjs**: PostCSS configuration for CSS processing.

- **tsconfig.json**: TypeScript configuration for type checking and transpilation.

- **requirements.txt**: List of manual install requirements (Node.js packages not installed by default with Next.js).

- **README.md**: Project documentation and instructions.

---

## Installation
1. Clone the repository:
	```bash
	git clone https://github.com/guru2112/task-management-system.git
	```
2. Install dependencies:
	```bash
	npm install
	```
3. Set up environment variables (see below).
4. Run the development server:
	```bash
	npm run dev
	```

## Usage
- Access the app at `http://localhost:3000` after starting the development server.
- Register a new user or log in with existing credentials.
- Create, view, and manage tasks from the dashboard.
- Admin users have additional controls for user and task management.

## Environment Variables
Create a `.env.local` file in the root directory and add the following:
```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
EMAIL_USER=your_email_address
EMAIL_PASS=your_email_password
```

## Technologies Used
- Next.js
- React
- TypeScript
- MongoDB & Mongoose
- Tailwind CSS
- JWT Authentication
- Google OAuth
- Nodemailer
- Multer (file uploads)
- ESLint, Prettier, Jest (dev tools)

## Testing
- Run tests using:
  ```bash
  npm test
  ```
- Jest and Supertest are used for unit and API testing.

## Contribution
Feel free to fork and contribute! Open issues or submit PRs for improvements.

## License
MIT

## Contact
For questions or support, contact [your-email@example.com](mailto:your-email@example.com)
