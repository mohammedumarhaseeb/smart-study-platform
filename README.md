# Smart Study Platform

Welcome to the Smart Study Platform! This is a complete full-stack educational platform built with the MERN stack (MongoDB, Express, React, Node.js) and a Python/Flask Machine Learning engine to enhance student learning.

## 📂 Project Structure

This repository contains the complete system across three main folders:

1. **`Smart_Study_Backend/`**: The Node.js Express server. Handles authentication, database interactions (MongoDB), and API routes for users, courses, and modules.
2. **`Smart_Study_Frontend/`**: The React.js frontend built with Vite. The user interface for students and faculty.
3. **`ml-engine/`**: The Python Flask server. Handles AI-driven processing such as transcript extraction, summarization, and OCR (Optical Character Recognition).

---

## 🚀 How to Run the Project (Step-by-Step)

Follow these exact steps to start the application on your computer without errors.

### Prerequisites
Before you start, make sure you have the following installed on your PC:
- **Node.js** (https://nodejs.org/)
- **Python** (https://www.python.org/)
- **MongoDB** running locally (or an Atlas connection string in your `.env` files).

---

### Step 1: Start the Backend Server
This runs the main Application Programming Interface (API) on `http://localhost:5000`.

1. Open a terminal.
2. Navigate to the backend folder:
   ```bash
   cd Smart_Study_Backend
   ```
3. Install the required Node packages (only needed the first time):
   ```bash
   npm install
   ```
4. Start the backend:
   ```bash
   npm run dev
   ```
   *(Keep this terminal open!)*

---

### Step 2: Start the Frontend Application
This runs the User Interface on `http://localhost:3000`.

1. Open a **New Terminal** window.
2. Navigate to the frontend folder:
   ```bash
   cd Smart_Study_Frontend
   ```
3. Install the required Node packages (only needed the first time):
   ```bash
   npm install
   ```
4. Start the frontend:
   ```bash
   npm run dev
   ```
   *(Keep this terminal open!)*

---

### Step 3: Start the ML Engine (AI Features)
This runs the Python server on `http://localhost:5001`.

1. Open a **New Terminal** (your 3rd terminal).
2. Navigate to the ML engine folder:
   ```bash
   cd ml-engine
   ```
3. Install the required Python packages (only needed the first time):
   ```bash
   pip install -r requirements.txt
   ```
4. Start the Python server:
   ```bash
   python app.py
   ```
   *(Keep this terminal open!)*

---

### 🎉 Step 4: Open the App
With all three terminals running in the background, open your web browser and go to:
**[http://localhost:3000](http://localhost:3000)**

You should now see the Smart Study Platform!
