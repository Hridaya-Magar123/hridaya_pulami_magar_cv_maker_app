# AI-Powered CV Maker

A powerful, full-stack application designed to help users create, customize, and optimize their Resumes/CVs. Featuring a modern drag-and-drop interface, high-quality templates, and AI-powered CV scoring.

---

## Features

- **Drag & Drop Builder:** Easily reorder sections and elements of your CV using a smooth interface.
- **AI CV Scoring:** Build a CV or upload an existing PDF, and get actionable feedback and a quality score powered by Hugging Face AI.
- **Real-Time Preview:** See exactly what your CV will look like as you type.
- **Export to PDF:** Download your finished CV in high-quality PDF format smoothly.
- **User Authentication:** Secure login, registration, and session management using JSON Web Tokens (JWT).
- **Admin Dashboard:** Access a dedicated admin panel with pagination to manage users and monitor app activity.

---

## Tech Stack

### Frontend
- **Framework:** [React 19](https://react.dev/) built with [Vite](https://vitejs.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Form Management:** React Hook Form
- **Animations:** Framer Motion
- **Drag & Drop:** `@dnd-kit`
- **HTTP Client:** Axios

### Backend
- **Environment:** Node.js & [Express.js](https://expressjs.com/)
- **Database:** [MongoDB](https://www.mongodb.com/) & Mongoose
- **Authentication:** JSON Web Tokens (JWT) & bcrypt
- **AI Integration:** Hugging Face Inference API
- **File Processing:** Multer & pdf-parse

---

## Getting Started

### Prerequisites

Make sure you have the following installed on your local machine:
- [Node.js](https://nodejs.org/en/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (Local server or MongoDB Atlas URI)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Hridaya-Magar123/hridaya_pulami_magar_cv_maker_app.git
   cd cv_maker_app
   ```

2. **Frontend Setup:**
   ```bash
   cd frontend
   npm install
   ```

3. **Backend Setup:**
   ```bash
   cd ../backend
   npm install
   ```

### Configuration

You need to establish environment variables for the backend. 
In the `backend` directory, create a `.env` file and supply the required values:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
HUGGING_FACE_API_KEY=your_hugging_face_api_key
```


### Running the App Locally

1. **Start the Backend Server (Terminal 1):**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start the Frontend Development Server (Terminal 2):**
   ```bash
   cd frontend
   npm run dev
   ```

3. Open your browser and navigate to `http://localhost:5173`

---

## Project Structure

```text
cv_maker_app/
│
├── backend/            # Processing, DB models, AI logic, and API routes
│   ├── controllers/    # Logic for API endpoints (Auth, CV, Admin, AI)
│   ├── middleware/     # Custom pipeline logic (auth, file uploads)
│   ├── models/         # Mongoose DB Schemas
│   ├── routes/         # Express API definitions
│   └── server.js       # Main backend entry point
│
├── frontend/           # The Vite + React user interface
│   ├── src/
│   │   ├── components/ # Reusable UI parts (Buttons, Navbars, Modals)
│   │   ├── pages/      # Main application views (Dashboard, Builder)
│   │   ├── App.jsx     # Main React component & Routing
│   │   └── main.jsx    # React DOM attachment point
│   └── package.json    # Frontend dependencies
│
└── README.md           # Project Documentation
```

## Testing

The backend includes a suite of tests utilizing `Jest` and `Supertest`. To run the backend tests:
```bash
cd backend
npm run test
```

## Deployment

The application is configured to be deployable on modern cloud platforms:
- **Frontend** can be seamlessly deployed on platforms like **Vercel**.
- **Backend** can be deployed to services like **Railway** or Render.

---

## Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page or submit a pull request if you want to help improve the project.
