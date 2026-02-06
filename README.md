# SquadUP: Smart Collaborative Platform

A web-based platform designed to simplify team formation and collaboration for students working on academic projects, hackathons, and technical contests. SquadUP connects students with compatible teammates through intelligent skill-based matching and provides real-time collaboration tools.

## ❗ Problem Statement

Students face significant challenges in finding compatible teammates for academic projects:
- **Social barriers**: Introverted students struggle to approach unfamiliar peers
- **Inefficient matching**: Random team allocation leads to skill mismatches
- **Time waste**: Finding teammates consumes time better spent on actual work
- **Limited reach**: Students rely on existing social circles, missing diverse talent
- **No centralized platform**: Lack of structured academic collaboration tools

SquadUP solves these problems by providing an intelligent, inclusive platform that democratizes team formation through skill-based matching and real-time collaboration features.

## ✨ Features

- **Skill-Based Matchmaking**: Intelligent algorithm recommends compatible teammates based on skills, interests, and availability
- **Project Management**: Create, browse, and apply to projects with detailed requirements and team size specifications
- **Real-Time Messaging**: Socket.IO-powered instant messaging with online/offline status indicators
- **Smart Notifications**: Live updates for applications, team invitations, and project activities with Accept/Reject/Message actions
- **User Profiles**: Customizable profiles showcasing skills, projects, and network connections
- **Application Workflow**: Complete lifecycle management (pending → accepted/rejected) with real-time updates
- **Team Visualization**: View accepted team members with avatars in project details
- **Responsive Design**: Mobile-first approach ensuring cross-platform compatibility

## 🛠️ Tech Stack

### Frontend
- React 18+ with Hooks
- Vite (Build tool)
- Socket.IO Client (Real-time communication)
- Axios (HTTP client)
- React Router (Routing)
- CSS3 (Responsive styling)

### Backend
- Node.js + Express.js
- MongoDB + Mongoose (Database)
- Socket.IO (WebSocket server)
- JWT (Authentication)
- bcrypt (Password encryption)

### DevOps
- Docker & Docker Compose (Optional)
- Git (Version control)

## 🏗️ Architecture

```
┌─────────────────────────────────────┐
│     React Frontend (Port 5173)      │
│   • User Interface                  │
│   • Socket.IO Client                │
└──────────────┬──────────────────────┘
               │ HTTP/WebSocket
┌──────────────▼──────────────────────┐
│   Express API Gateway (Port 5001)   │
│   • JWT Authentication              │
│   • RESTful APIs                    │
│   • Socket.IO Server                │
└──────────────┬──────────────────────┘
               │
    ┌──────────┼──────────┐
    │          │          │
┌───▼───┐  ┌──▼────┐  ┌──▼────────┐
│ User  │  │Project│  │  Message  │
│Service│  │Service│  │  Service  │
└───┬───┘  └──┬────┘  └──┬────────┘
    └─────────┼──────────┘
┌─────────────▼──────────────────────┐
│      MongoDB Database (Port 27017) │
│   • users  • projects              │
│   • messages  • notifications      │
│   • applications                   │
└────────────────────────────────────┘
```

**Workflow:**
1. User registers/logs in → JWT token issued
2. User creates/browses projects → Stored in MongoDB
3. User applies to project → Application created, notification sent
4. Project owner accepts/rejects → Real-time Socket.IO event emitted
5. Applicant receives instant notification → Can start messaging

## 📥 Installation

### Prerequisites
- Node.js (v18+)
- MongoDB (v7+)
- npm or yarn

### MongoDB Setup

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community@7
brew services start mongodb-community
```

**Linux (Ubuntu):**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update && sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

**Windows:** Download from [MongoDB Download Center](https://www.mongodb.com/try/download/community)


### Configuration

**Backend** (`backend/.env`):
```env
PORT=5001
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/squadup
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

**Frontend** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5001/api
```

> **Note:** Port 5001 is used instead of 5000 to avoid macOS AirPlay conflicts.

## 🚀 Usage

### Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Expected output:
```
✅ MongoDB Connected: localhost
✅ Server running on port 5001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Access at: `http://localhost:5173`

### Verify Backend
```bash
curl http://localhost:5001/api/health
# Response: {"status":"OK","message":"SquadUP API is running","mongodb":"connected"}
```

### Docker (Optional)
```bash
docker-compose up       # Start all services
docker-compose down     # Stop all services
```

## 🧪 Testing (Two Users on Same PC)

### Method 1: Different Browsers
1. **Browser 1 (Chrome)**: Register as Alice (`alice@test.com`)
2. **Browser 2 (Firefox/Safari)**: Register as Bob (`bob@test.com`)

### Method 2: Incognito Mode
1. **Regular Window**: User 1
2. **Incognito Window**: User 2

### Test Workflow
```
1. User A creates project
2. User B views project → Clicks "Apply to Join"
3. User A receives real-time notification
4. User A clicks "Accept"
5. User B receives acceptance notification instantly
6. Both users can now message each other
```

## 📁 Folder Structure

```
squadup/
├── backend/
│   ├── config/          # Database configuration
│   ├── middleware/      # Auth & error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API endpoints
│   ├── .env            # Environment variables
│   └── server.js       # Main server file
├── frontend/
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── context/    # Auth & Socket context
│   │   ├── pages/      # Page components
│   │   ├── utils/      # API utilities
│   │   └── App.jsx     # Root component
│   ├── .env           # Frontend config
│   └── vite.config.js # Build configuration
├── docs/              # Documentation files
└── docker-compose.yml # Docker setup
```

## 📊 Results

### Current Implementation Status
✅ User authentication (register/login with JWT)  
✅ Project creation and browsing  
✅ Skill-based filtering  
✅ Application submission  
✅ Real-time notifications via Socket.IO  
✅ Accept/Reject applications with instant updates  
✅ One-on-one messaging  
✅ Team member visualization  
✅ Responsive UI  

### Sample Output
- **Registration**: User account created, JWT token issued
- **Project Creation**: Project stored in database, visible to all users
- **Application**: Status updated (pending → accepted/rejected) in real-time
- **Messaging**: Messages delivered instantly via WebSocket
- **Notifications**: Appear immediately without page refresh

## 🔮 Future Scope

- **AI-Powered Matching**: Machine learning-based teammate recommendations
- **Gamification**: Points, badges, and leaderboards
- **Video Conferencing**: Integrated video calls
- **Mobile Apps**: Native iOS/Android applications
- **Calendar Integration**: Sync with academic calendars
- **Mentorship System**: Connect students with mentors
- **Analytics Dashboard**: Project success metrics
- **LMS Integration**: University learning management system sync
