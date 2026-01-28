# 📊 AI-Powered Data Analysis Automation Tool

**DS Automation** is an intelligent full-stack platform that automates exploratory data analysis (EDA), generates insights, and provides ML model recommendations through an interactive AI assistant.  
Built with **Django REST Framework** and **Next.js**, it streamlines the entire data analysis workflow from upload to actionable insights.

---

## 🌟 Features

- 📤 **Smart File Upload**: Supports CSV and Excel files with automatic validation.
- 🔍 **Automated EDA**: Generates comprehensive statistical analysis, correlation matrices, and distribution insights.
- 📈 **Interactive Visualizations**: Dynamic charts including histograms, scatter plots, box plots, and correlation heatmaps.
- 🤖 **AI-Powered Assistant**: Agenic chatbot that answers questions about your data and analysis results.
- 💡 **ML Model Recommendations**: Suggests appropriate machine learning models based on dataset characteristics.
- 📋 **Column Profiling**: Detailed information about each column including data types, missing values, and statistics.
- 📊 **Analysis History**: Track all your previous analyses with easy access to past results.
- 🔐 **User Authentication**: Secure login system with protected routes using JWT.
- 📄 **Report Generation**: Export analysis results and visualizations as comprehensive reports.
- 🎨 **Modern UI**: Beautiful, responsive interface built with shadcn/ui components.

---

## 🚀 Tech Stack

### Backend

- **Django 5.1** – Web framework
- **Django REST Framework** – RESTful API
- **simpleJWT** – JSON Web Token Authentication
- **Pandas & NumPy** – Data processing & analysis
- **Scikit-learn** – Statistical analysis & ML utilities
- **SQLite** – Database (easily switchable to PostgreSQL)
- **LangChain** – Pandas dataframe agent framework
- **Google Gemini API** – AI assistant powered by Gemini 2.5 Flash models

### Frontend

- **Next.js 15** – React framework
- **TypeScript** – Type-safe development
- **Tailwind CSS** – Styling
- **shadcn/ui** – UI component library
- **Plotly.js** – Interactive charts
- **React Context** – State management

---

## 📡 API Endpoints

### 🔐 Authentication (JWT)

| Method | Endpoint             | Description                                    |
| -----: | -------------------- | ---------------------------------------------- |
|   POST | `/api/auth/login/`   | Login and receive JWT access & refresh tokens. |
|   POST | `/api/auth/refresh/` | Refresh access token using refresh token.      |
|   POST | `/api/auth/logout/`  | Blacklist refresh token (logout).              |

---

### 📊 Dataset Analysis

|     Method | Endpoint                              | Description                                                                                         |
| ---------: | ------------------------------------- | --------------------------------------------------------------------------------------------------- |
| GET / POST | `/api/analysis/dataset-analysis/`     | Upload CSV/Excel file and get AI-powered analysis with EDA, visualizations, and ML recommendations. |
|        GET | `/api/analysis/history/`              | Get all analyzed datasets for the current user.                                                     |
|        GET | `/api/analysis/detail/<analysis_id>/` | Retrieve complete analysis details for a specific analysis ID.                                      |

---

### 🤖 AI Assistant

| Method | Endpoint                      | Description                                                      |
| -----: | ----------------------------- | ---------------------------------------------------------------- |
|   POST | `/api/analysis/ai-assistant/` | Interactive Q&A about your dataset using LangChain pandas agent. |

---

### 👤 User Profile

| Method | Endpoint                 | Description                             |
| -----: | ------------------------ | --------------------------------------- |
|    GET | `/api/analysis/profile/` | Get current user's profile information. |

---

## 📥 Setup & Installation

### Prerequisites

- Python 3.11+
- Node.js 18+
- pnpm (or npm/yarn)

### 1. Clone the Repository

```bash
git clone https://github.com/YasserAlbogami/data_analysis_tool_backend
cd automation_tool
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # On Linux/Mac: source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Navigate to Django project
cd tool_APIs

# Run migrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Start development server
python manage.py runserver
```

> Backend API available at: `http://127.0.0.1:8000/`  
> Django Admin: `http://127.0.0.1:8000/admin/`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

> Frontend available at: `http://localhost:3000/`

### 4. Environment Configuration

Create a `.env` file in `backend/tool_APIs/`:

```env
SECRET_KEY=your-django-secret-key
DEBUG=True
GEMINI_API_KEY_FOR_LLM=your-gemini-api-key
ANALYSIS_API_KEY=your-gemini-api-key
ALLOWED_HOSTS=localhost,127.0.0.1
```

---

## 🎯 Usage Workflow

1. **Register/Login** – Create an account and login to access the platform.
2. **Upload Dataset** – Upload your CSV or Excel file through the dashboard.
3. **View Overview** – Get instant summary statistics and dataset preview.
4. **Explore Visualizations** – Interactive charts show distributions, correlations, and patterns.
5. **Check Column Info** – Detailed profiling of each column with data quality metrics.
6. **Get ML Recommendations** – See which machine learning models suit your data.
7. **Ask AI Assistant** – Chat with the AI to get insights and explanations about your data.
8. **Export Reports** – Download comprehensive analysis reports for sharing.

---

## 📁 Folder Structure

```
automation_tool/
├── backend/                # Django backend
│   ├── main.py            # FastAPI endpoint (optional)
│   ├── requirements.txt   # Python dependencies
│   ├── pyproject.toml     # Project configuration
│   └── tool_APIs/         # Django project
│       ├── manage.py      # Django management script
│       ├── db.sqlite3     # SQLite database
│       ├── analysis_app/  # Main Django app
│       │   ├── models.py  # Database models
│       │   ├── views.py   # API views
│       │   ├── urls.py    # URL routing
│       │   └── migrations/
│       └── tool_APIs/     # Project settings
│           ├── settings.py
│           └── urls.py
├── frontend/              # Next.js frontend
│   ├── app/              # Next.js 15 app directory
│   │   ├── layout.tsx    # Root layout
│   │   ├── page.tsx      # Home page
│   │   ├── about/        # About page
│   │   └── login/        # Login page
│   ├── components/       # React components
│   │   ├── analysis-dashboard.tsx
│   │   ├── chart-visualizations.tsx
│   │   ├── chat-assistant.tsx
│   │   ├── file-upload.tsx
│   │   └── ui/           # shadcn/ui components
│   ├── services/         # API service layer
│   │   ├── analysisService.ts
│   │   └── authService.ts
│   ├── contexts/         # React contexts
│   └── package.json      # Node dependencies
├── agent_building.ipynb  # Jupyter notebook for AI agent development
└── README.md             # Project documentation
```

---

## 👥 Development Team - DataBuild

- **Yasser Albogami (Team Leader)** – Data Scientist & Backend Developer
- **Majed** – AI engineer
- **Joud** – Frontend Developer
- **Rafal** – Data Analyst
- **Raghad** – ML Engineer
- **Lian** – UI/UX Designer

---

## 📜 License

© 2026 Data Science Club of KAU

This project is licensed under the Business Source License 1.1 (BSL) until `2027-11-01`, then it becomes licensed under Apache License 2.0 - see the `LICENSE` file for details.

---

## 📬 Contact

Developed by DataBuild Team Data Science Club of KAU

---

## 🌍 Future Plans

- 🔄 **Advanced ML Training** – Train and export models directly from the platform
- 📊 **Real-time Collaboration** – Share analyses with team members
- 🌐 **Cloud Deployment** – Deploy on AWS/Azure with scalable infrastructure
- 📱 **Mobile App** – Native mobile application for on-the-go analysis
- 🔔 **Scheduled Reports** – Automated report generation and email delivery
- 🧩 **API Integrations** – Connect with popular data sources (Google Sheets, databases)
- 🎓 **Educational Mode** – Guided tutorials for learning data analysis concepts
