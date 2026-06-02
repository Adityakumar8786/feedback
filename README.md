# OUTR Feedback System

A comprehensive **Feedback Management System** designed for **Odisha University of Technology and Research (OUTR)** to collect, manage, and analyze feedback from students, teachers, and HODs.

---

## 📋 Table of Contents
- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [License](#license)

---

## Project Overview

The **OUTR Feedback System** is a full-stack web application that enables systematic collection and management of academic feedback. It supports role-based access for **Students**, **Teachers**, and **HODs**, allowing structured feedback submission, review, and analysis.

### Objectives
- Digitize the traditional feedback process
- Provide role-based authentication and authorization
- Enable real-time feedback submission and viewing
- Generate actionable insights for academic improvement

---

## Features

### Authentication & Authorization
- User registration and login
- Role-based access control (Student, Teacher, HOD)
- JWT-based authentication
- Secure password hashing

### Feedback Management
- Submit course-wise feedback
- Teacher performance feedback
- Anonymous feedback option
- Feedback status tracking

### User Roles
- **Student**: Submit feedback for courses and teachers
- **Teacher**: View feedback received for their courses
- **HOD**: View department-wide feedback and analytics

### Additional Features
- File upload support (for supporting documents)
- CSV feedback import capability
- Responsive design for all devices

---

## Technology Stack

### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js** | Runtime environment |
| **Express.js** | Web framework for building RESTful APIs |
| **MySQL2** | Database (Relational Database Management) |
| **JWT (jsonwebtoken)** | Authentication and authorization |
| **bcryptjs** | Password hashing and security |
| **Multer** | File upload handling |
| **CORS** | Cross-Origin Resource Sharing |
| **dotenv** | Environment variable management |
| **Nodemon** | Development server auto-restart |

### Frontend
| Technology | Purpose |
|------------|---------|
| **React.js** | UI library for building dynamic interfaces |
| **Vite** | Fast build tool and development server |
| **React Router DOM** | Client-side routing |
| **Axios** | HTTP client for API calls |
| **CSS** | Styling |

### Tools & Others
- **Git** - Version Control
- **Postman** - API Testing
- **MySQL Workbench** - Database management

---

## System Architecture

The project follows **MERN-like** architecture (though using **MySQL** instead of MongoDB):

- **Client Layer** → React.js Frontend
- **API Layer** → Express.js REST APIs
- **Business Logic Layer** → Controllers + Services
- **Data Layer** → MySQL Database
- **Middleware** → Authentication, Validation, Error Handling

---

## Project Structure

```bash
outr-feedback-system/
├── backend/
│   ├── config/             # Database configuration
│   ├── controllers/        # Request handlers
│   ├── middleware/         # Auth, validation, error middleware
│   ├── models/             # Database models & queries
│   ├── routes/             # API route definitions
│   ├── uploads/            # Uploaded files
│   ├── server.js           # Entry point
│   ├── .env                # Environment variables (gitignored)
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── utils/
│   │   └── App.jsx
│   ├── vite.config.js
│   └── package.json
│
└── README.md