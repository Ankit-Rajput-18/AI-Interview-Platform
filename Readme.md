# 🤖 AI Interview Preparation Platform

### *Ace Your Next Interview with the Power of Artificial Intelligence*

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-8.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com/)
[![Express](https://img.shields.io/badge/Express-4.18-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Tailwind](https://img.shields.io/badge/Tailwind-3.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Gemini](https://img.shields.io/badge/Gemini-AI-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)

[Live Demo](#) • [Report Bug](https://github.com/YOUR_USERNAME/ai-interview-platform/issues) • [Request Feature](https://github.com/YOUR_USERNAME/ai-interview-platform/issues)

</div>

---

## 📋 Table of Contents
- [About](#-about-the-project)
- [Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-system-architecture)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Documentation](#-api-documentation)
- [Folder Structure](#-folder-structure)
- [Contact](#-contact)

---

## 🎯 About the Project

An **AI-powered interview preparation platform** built with the MERN Stack and Google Gemini API that helps job seekers practice and improve their interview skills through smart resume analysis, dynamic question generation, and real-time AI feedback.

> Built by a fresher, for freshers - to help crack that dream job interview!

---

## ✨ Key Features

### 🔐 Authentication System
- Secure JWT-based authentication
- Password hashing with bcrypt
- Protected routes and middleware
- Persistent login sessions

### 📄 Resume Management
- PDF upload with drag and drop
- Cloud storage via Cloudinary
- AI-powered skill extraction
- Education and experience parsing

### 🤖 AI Question Generation
- Role-specific question generation using Gemini AI
- 3 difficulty levels - Easy, Medium, Hard
- Custom question count from 3 to 20
- Categories - Technical, Behavioral, Situational, Problem-solving, System Design

### 🎤 Mock Interview Experience
- Real-time countdown timer per question
- Voice input using Speech-to-Text
- Hint system for guidance
- Skip question option
- Live answer quality indicator
- Color-coded progress tracking

### 📊 AI Feedback and Scoring
- Individual question scoring out of 10
- Detailed AI feedback per answer
- Overall performance analysis
- Strengths and improvement areas
- AI-generated overall comment

### 📈 Dashboard and Analytics
- Total interviews tracking
- Average score monitoring
- Recent interviews list
- Skills visualization
- Progress charts
- Achievement badges
- Streak tracking

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React.js | 18.2.0 | UI Framework |
| Tailwind CSS | 3.3.6 | Styling |
| React Router | 6.20.1 | Navigation |
| Axios | 1.6.2 | API Calls |
| Recharts | 2.10.3 | Charts and Analytics |
| React Hot Toast | 2.4.1 | Notifications |
| React Icons | 4.12.0 | Icons |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 18+ | Runtime |
| Express.js | 4.18.2 | Web Framework |
| MongoDB | 8.0.3 | Database |
| Mongoose | 8.0.3 | ODM |
| JWT | 9.0.2 | Authentication |
| Bcrypt.js | 2.4.3 | Password Hashing |
| Multer | 1.4.5 | File Upload |
| PDF-Parse | 1.1.1 | Resume Parsing |

### AI and Cloud Services
| Service | Purpose |
|---------|---------|
| Google Gemini 1.5 Flash | Question Generation and Feedback |
| Cloudinary | Resume and File Storage |
| MongoDB Atlas | Cloud Database |

---

## 🏗️ System Architecture

Client (React.js)
|
| HTTP REST API
|
Server (Express.js)
|
|-----> MongoDB Atlas (Database)
|-----> Cloudinary (File Storage)
|-----> Gemini AI (Questions + Feedback)


---

## 🚀 Getting Started

### Prerequisites
- Node.js v18 or higher
- Git
- MongoDB Atlas Account (Free)
- Cloudinary Account (Free)
- Google AI Studio Account (Free)

### Installation

**1. Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/ai-interview-platform.git
cd ai-interview-platform

2. Setup Backend

cd server
npm install

3. Setup Frontend

cd ../client
npm install

4. Configure Environment Variables

Create server/.env file:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
GEMINI_API_KEY=your_gemini_api_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
NODE_ENV=development

Create client/.env file:

VITE_API_URL=http://localhost:5000/api

5. Run the Application

Terminal 1 - Backend:

cd server
npm run dev

Terminal 2 - Frontend:

cd client
npm run dev

6. Open Browser

http://localhost:3000

📡 API Documentation

Authentication

POST   /api/auth/register          Register new user
POST   /api/auth/login             Login user
GET    /api/auth/profile           Get user profile (Protected)

Resume

POST   /api/resume/upload          Upload PDF resume (Protected)
GET    /api/resume                 Get user resume (Protected)
DELETE /api/resume                 Delete resume (Protected)

Interview

POST   /api/interview/create           Create new interview (Protected)
POST   /api/interview/submit-answer    Submit answer with AI feedback (Protected)
PUT    /api/interview/complete/:id     Complete interview (Protected)
GET    /api/interview                  Get all interviews (Protected)
GET    /api/interview/:id              Get interview by ID (Protected)

Dashboard

GET    /api/dashboard/stats        Get dashboard statistics (Protected)

📁 Folder Structure

AI Interview Preparation Platform/
│
├── client/                         React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Common/
│   │   │   │   ├── Navbar.jsx      Navigation bar
│   │   │   │   ├── PrivateRoute.jsx Protected routes
│   │   │   │   ├── Loader.jsx      Loading animation
│   │   │   │   └── ScoreCircle.jsx SVG score display
│   │   │   └── Interview/
│   │   │       ├── Timer.jsx       Countdown timer
│   │   │       └── VoiceInput.jsx  Speech recognition
│   │   ├── pages/
│   │   │   ├── Home.jsx            Landing page
│   │   │   ├── Login.jsx           Login page
│   │   │   ├── Register.jsx        Register page
│   │   │   ├── Dashboard.jsx       Main dashboard
│   │   │   ├── ResumeUpload.jsx    Resume manager
│   │   │   ├── InterviewPage.jsx   Interview session
│   │   │   ├── InterviewResult.jsx Results and feedback
│   │   │   ├── History.jsx         Interview history
│   │   │   └── Profile.jsx         User profile and stats
│   │   ├── context/
│   │   │   └── AuthContext.jsx     Global auth state
│   │   ├── utils/
│   │   │   └── api.js              Axios instance
│   │   ├── App.jsx                 Main app with routes
│   │   ├── main.jsx                Entry point
│   │   └── index.css               Global styles
│   ├── .env                        Frontend env variables
│   ├── index.html                  HTML template
│   ├── vite.config.js              Vite config
│   ├── tailwind.config.js          Tailwind config
│   └── package.json
│
├── server/                         Node.js Backend
│   ├── config/
│   │   ├── db.js                   MongoDB connection
│   │   ├── cloudinary.js           Cloudinary setup
│   │   └── gemini.js               Gemini AI setup
│   ├── controllers/
│   │   ├── authController.js       Auth business logic
│   │   ├── resumeController.js     Resume business logic
│   │   ├── interviewController.js  Interview business logic
│   │   └── dashboardController.js  Dashboard business logic
│   ├── models/
│   │   ├── User.js                 User mongoose schema
│   │   ├── Resume.js               Resume mongoose schema
│   │   └── Interview.js            Interview mongoose schema
│   ├── routes/
│   │   ├── authRoutes.js           Auth API endpoints
│   │   ├── resumeRoutes.js         Resume API endpoints
│   │   ├── interviewRoutes.js      Interview API endpoints
│   │   └── dashboardRoutes.js      Dashboard API endpoints
│   ├── middleware/
│   │   ├── authMiddleware.js       JWT token verification
│   │   └── upload.js               Multer file upload config
│   ├── utils/
│   │   ├── resumeParser.js         PDF text extraction
│   │   └── questionGenerator.js    AI question and feedback
│   ├── .env                        Backend env variables
│   ├── server.js                   Main Express server
│   └── package.json
│
├── .gitignore                      Git ignore rules
└── README.md                       Project documentation