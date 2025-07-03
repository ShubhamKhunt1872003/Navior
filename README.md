# Navior

Navior is a cultural site exploration platform for Chemnitz. This project includes:
- Node.js + Express backend
- Vite-based frontend
- MongoDB for data storage

---

## Technology Stack

- **Frontend:** React.js, TypeScript, Vite
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (with data initialization via Python)
- **Version Control & Project Management:** GitHub

---

## Requirements
Make sure the following are installed on your system:
- **Node.js** (v16.x or higher recommended)
- **npm** (v9.x or higher recommended)
- **Python** (v3.10 or higher recommended)
- **pip** (Python package installer)   
  > If `pip` is not installed, install it using:  
  ```bash
  python -m ensurepip --upgrade
- **MongoDB** (v6.0 or higher recommended)

---

## Database Setup

1. Make sure MongoDB is running locally on:
mongodb://localhost:27017/


2. Make sure the `Chemnitz.geojson` file is present in the same directory as `database.py`.

3. Install required Python packages:
```bash
pip install pymongo
```

2. Run the following Python script to create and populate the database:

```bash
python database.py
```

This will:
- Create a database named `navior`
- Create a collection named `places`
- Insert all **384 cultural site records** in Chemnitz

---

## frontend Setup

1. Navigate to the frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the `frontend/` directory (if not already present) with the following content:
```env
VITE_BASE_URL=http://localhost:3000/api
```

4. Run the frontend:
```bash
npm run dev
```

---

## Backend Setup

1. Navigate to the backend folder (root of the project or `backend/` depending on structure)

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (if not already present) with the following content:
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/navior
JWT_SECRET=NAVIOR_TUC_d@4398754353dsgfSWs
```

4. Run the backend:
```bash
npm run dev
```

Backend will start on: [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
navior/
├── backend/
│   ├── .env
│   ├── server.js
│   └── ...
├── frontend/
│   ├── .env
│   ├── vite.config.js
│   └── ...
├── db.py
└── README.md
```

---

## Notes

- Ensure MongoDB is running **before** executing `db.py`
- Verify that all 384 records are inserted into the `places` collection
- Backend typically runs on port `3000`
- Frontend (Vite) typically runs on port `5173`

---

## Author

Developed by Shubham Khunt
