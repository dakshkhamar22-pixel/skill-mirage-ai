# Smart QR Attendance System

A full-stack, hackathon-winning web application for managing classroom attendance via QR codes. Teachers generate time-limited QR codes; students scan them to mark attendance instantly — with real-time updates powered by Socket.io.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔐 JWT Auth | Role-based (Teacher / Student) secure login & signup |
| 📱 QR Generation | Teacher generates QR with 30-second auto-expiry to prevent cheating |
| ⚡ Real-time | Socket.io broadcasts live attendance as students scan |
| 📊 Analytics | Recharts-powered attendance trends, class comparisons |
| 📁 CSV Export | Download attendance records per class |
| 🏆 Leaderboard | Student attendance percentage ranking |
| 🎨 3D Landing | Three.js animated background, glassmorphism, Framer Motion |
| 📱 Responsive | Mobile-first design |

---

## 🛠 Tech Stack

**Frontend**
- Next.js 14 (App Router)
- Tailwind CSS (glassmorphism, gradients)
- Framer Motion (animations)
- Three.js / @react-three/fiber (3D hero background)
- Socket.io client
- Recharts (analytics)
- Axios

**Backend**
- Node.js + Express.js
- Socket.io
- MongoDB + Mongoose
- JWT authentication
- bcryptjs password hashing
- QRCode (base64 PNG generation)
- json2csv (CSV export)

---

## 📁 Project Structure

```
├── frontend/                    # Next.js application
│   ├── app/
│   │   ├── page.tsx             # 3D landing page
│   │   ├── auth/login/          # Login (Teacher/Student)
│   │   ├── auth/signup/         # Signup
│   │   ├── teacher/             # Teacher dashboard & tools
│   │   │   ├── page.tsx         # Dashboard overview
│   │   │   ├── classes/         # Class management
│   │   │   ├── generate-qr/     # QR generator with live attendance
│   │   │   ├── analytics/       # Charts & analytics
│   │   │   └── students/        # Student leaderboard
│   │   └── student/             # Student portal
│   │       ├── page.tsx         # Student dashboard
│   │       ├── classes/         # Joined classes
│   │       ├── scan-qr/         # Mark attendance
│   │       └── attendance/      # Attendance history
│   ├── components/
│   │   ├── ThreeBackground.tsx  # Three.js 3D animated background
│   │   ├── QRDisplay.tsx        # QR code + 30s countdown
│   │   ├── StatCard.tsx         # Dashboard stat card
│   │   ├── ClassCard.tsx        # Class info card
│   │   ├── Sidebar.tsx          # Navigation sidebar
│   │   └── AttendanceTable.tsx  # Attendance data table
│   ├── context/AuthContext.tsx  # Auth state management
│   └── lib/
│       ├── api.ts               # Axios instance with JWT interceptor
│       ├── auth.ts              # Token/user localStorage helpers
│       └── socket.ts            # Socket.io client
│
├── backend/                     # Express.js API
│   ├── server.js                # Entry point, Socket.io, QR sessions Map
│   ├── models/
│   │   ├── User.js              # Teacher/Student schema
│   │   ├── Class.js             # Class with unique code
│   │   ├── AttendanceSession.js # QR session record
│   │   └── Attendance.js        # Individual attendance record
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── teacherController.js
│   │   ├── studentController.js
│   │   └── attendanceController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── teacherRoutes.js
│   │   ├── studentRoutes.js
│   │   └── attendanceRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT verification
│   │   └── roleMiddleware.js    # Role-based access control
│   └── utils/
│       ├── qrGenerator.js       # QRCode base64 generator
│       └── csvExporter.js       # json2csv exporter
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)

### 1. Clone & Setup Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

### 2. Setup Frontend

```bash
cd frontend
npm install
# .env.local is pre-configured for localhost:5000
npm run dev
```

### 3. Open the App

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

---

## 🔑 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register (teacher or student) |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user profile |

### Teacher
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/teacher/classes` | Create a class |
| GET | `/api/teacher/classes` | List all classes |
| GET | `/api/teacher/classes/:id` | Class details with students |
| POST | `/api/teacher/classes/:id/generate-qr` | Generate 30s QR |
| GET | `/api/teacher/attendance` | All attendance records |
| GET | `/api/teacher/classes/:id/export-csv` | Download CSV |

### Student
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/student/join-class` | Join class by code |
| GET | `/api/student/classes` | My classes |
| POST | `/api/student/mark-attendance` | Mark attendance with session ID |
| GET | `/api/student/attendance` | My attendance history |
| GET | `/api/student/attendance/stats` | Per-class stats |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/attendance/live/:classId` | Live session attendance |

---

## 🔌 Socket.io Events

| Event | Direction | Payload |
|-------|-----------|---------|
| `qr-generated` | Server → Client | `{ sessionId, classId, expiresAt }` |
| `attendance-marked` | Server → Client | `{ student, markedAt, classId }` |

Clients join room `class-${classId}` to receive class-specific events.

---

## 🎨 UI Highlights

- **Landing Page**: Full-screen Three.js animated 3D shapes, glassmorphism hero card, Framer Motion feature grid
- **QR Generator**: Live circular countdown (SVG), real-time student list with slide-in animations
- **Teacher Dashboard**: Gradient stat cards, attendance table, quick actions
- **Student Dashboard**: Class progress bars, attendance calendar, scan confirmation animation
- **Analytics**: Recharts line/bar charts with gradient fills

---

## 📦 Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smart-qr-attendance
JWT_SECRET=your_super_secret_jwt_key_here
FRONTEND_URL=http://localhost:3000
QR_TTL_MS=30000
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

---

## 🏆 Hackathon Highlights

This project showcases:
- ✅ Full-stack integration (Next.js ↔ Express ↔ MongoDB)
- ✅ Real-time architecture (Socket.io)
- ✅ Security best practices (JWT, bcrypt, 30s QR expiry, duplicate prevention)
- ✅ Production-grade UI (3D, glassmorphism, animations)
- ✅ Data export capabilities (CSV)
- ✅ Role-based access control
- ✅ Responsive mobile-first design