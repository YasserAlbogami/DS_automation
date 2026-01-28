# Frontend Pages & Components Documentation

**Last Updated:** January 20, 2026  
**Purpose:** Detailed documentation of all frontend pages, components, and their integration points with Django backend

---

## 📋 Table of Contents

1. [Pages Overview](#pages-overview)
2. [Main Application Flow](#main-application-flow)
3. [Component Details](#component-details)
4. [Data Flow & State Management](#data-flow--state-management)
5. [Backend Integration Points](#backend-integration-points)
6. [Dummy Data Sources](#dummy-data-sources)

---

## 🌐 Pages Overview

### 1. **Login Page** (`app/login/page.tsx`)

**Route:** `/login`  
**Purpose:** User authentication page  
**Status:** ✅ Fully implemented with demo mode

#### Features:

- Username and password input fields
- "Remember me" checkbox
- Password visibility toggle
- Form validation
- Loading state with spinner
- Error message display
- Animated UI with Framer Motion

#### Backend Integration:

- **Endpoint:** `POST /api/auth/login/` (not yet implemented in Django)
- **Current State:** Uses demo credentials (`demo` / `demo123`)
- **Request Format:**
  ```json
  {
    "username": "demo",
    "password": "demo123"
  }
  ```
- **Expected Response:**
  ```json
  {
    "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
  }
  ```

#### DEMO_MODE Setting:

- Located in: `services/authService.ts`
- Currently set to: `true`
- When `true`: Accepts hardcoded demo credentials
- When `false`: Connects to real Django backend

**What needs to be integrated:**

- Django JWT authentication endpoint
- Real user database
- Password hashing/validation
- Token generation and validation

---

### 2. **Main Dashboard** (`app/page.tsx`)

**Route:** `/` (Protected)  
**Purpose:** Main application page with file upload and analysis results  
**Status:** ✅ Fully implemented, uses dummy data

#### Page States:

1. **Initial State** - File upload interface
2. **Analyzing State** - Loading animation while processing
3. **Results State** - Display analysis dashboard
4. **History State** - Show previous analyses
5. **Settings State** - User preferences

#### Sub-pages (via state management):

- **Dashboard View** (default)
- **History View** - Past analysis records
- **Settings View** - Theme preferences, app info

#### Features:

- Protected route (requires authentication)
- Sidebar navigation
- Theme switcher (light/dark/system)
- Chat assistant toggle
- File upload component
- Analysis results dashboard
- LocalStorage for history and preferences

**What needs to be integrated:**

- Connect file upload to Django endpoint
- Load real analysis results from backend
- Save/retrieve analysis history from database
- User session management

---

## 🧩 Component Details

### 3. **File Upload Component** (`components/file-upload.tsx`)

**Purpose:** Upload CSV/Excel files for analysis  
**Status:** ✅ UI complete, not connected to backend

#### Features:

- Drag-and-drop file upload
- File type validation (CSV, XLS, XLSX)
- File size validation (10MB limit)
- Visual feedback for dragging
- File preview with size and details
- Animated upload button

#### Current Behavior:

- Validates file locally
- Triggers analysis animation
- Shows dummy results after 2 seconds

#### Backend Integration Point:

- **Endpoint:** `POST /analysis/dataset-analysis/` ⚠️ **TO BE CREATED**
- **Request:** FormData with file
- **Response:** Full analysis results

**What the backend should do:**

1. Receive uploaded CSV/Excel file
2. Parse and validate the file
3. Perform dataset overview analysis
4. Generate AI description using LLM
5. Perform EDA (Exploratory Data Analysis)
6. Generate visualizations
7. Recommend ML models
8. Return all results in one response

---

### 4. **Analysis Dashboard** (`components/analysis-dashboard.tsx`)

**Purpose:** Display comprehensive analysis results  
**Status:** ✅ Complete with dummy data

#### Sub-components:

1. Dataset Overview
2. Dataset Description
3. EDA Results
4. Chart Visualizations
5. Model Recommendations

#### Features:

- "New Analysis" button (resets to upload)
- "Export Report" button (not implemented)
- Animated sections with stagger effect

**What needs to be integrated:**

- Real dataset analysis from Django
- Export functionality to PDF/CSV
- Save analysis to history

---

### 5. **Dataset Overview** (`components/dataset-overview.tsx`)

**Purpose:** Show basic dataset statistics  
**Status:** ✅ UI complete, uses hardcoded dummy data

#### Displays:

- Total Rows: `1847`
- Total Columns: `12`
- Missing Values: `23`
- Data Types: `8 numeric, 3 categorical, 1 datetime`

#### Dummy Data Location:

```typescript
const DUMMY_DATA = {
  rows: 1847,
  columns: 12,
  missingValues: 23,
  dataTypes: {
    numeric: 8,
    categorical: 3,
    datetime: 1,
  },
};
```

**Backend should provide:**

```json
{
  "total_rows": 1847,
  "total_columns": 12,
  "missing_values": 23,
  "data_types": {
    "numerical": 8,
    "categorical": 3,
    "datetime": 1
  }
}
```

---

### 6. **Dataset Description** (`components/dataset-description.tsx`)

**Purpose:** Display AI-generated description of the dataset  
**Status:** ✅ UI complete, uses dummy text

#### Features:

- Loading skeleton while generating
- AI icon indicator
- Markdown-style formatting
- Copy to clipboard (not implemented)

#### Current Dummy Description:

```
"This dataset captures detailed individual performance statistics for a
selection of professional basketball players, likely from a specific season.
It provides a comprehensive look at how players contribute across various
aspects of the game, including scoring, shooting, rebounding, and playmaking,
offering insights into individual player effectiveness."
```

#### Data Source:

- `services/analysisService.ts` → `DUMMY_DATA.dataset_description`
- Loaded with 1 second simulated delay

**Backend should:**

- Use LLM (OpenAI, Anthropic, etc.) to analyze dataset
- Generate natural language description
- Include key insights and patterns
- Return as plain text string

---

### 7. **EDA Results** (`components/eda-results.tsx`)

**Purpose:** Show exploratory data analysis statistics  
**Status:** ✅ UI complete, uses dummy data

#### Tabs:

1. **Statistics Tab** - Numerical column statistics
2. **Categories Tab** - Categorical column analysis
3. **Correlations Tab** - Variable correlations

#### Dummy Data Structure:

```typescript
{
  numeric: [
    { column: "age", mean: 45.2, median: 42, std: 12.5, min: 18, max: 85 },
    { column: "income", mean: 65400, median: 58000, std: 28900, min: 22000, max: 185000 },
    { column: "score", mean: 7.8, median: 8.1, std: 1.3, min: 3.2, max: 9.9 }
  ],
  categorical: [
    { column: "category", uniqueValues: 5, mostCommon: "Type A", frequency: 542 }
  ],
  correlations: [
    { var1: "income", var2: "age", correlation: 0.78 }
  ]
}
```

**Backend should provide:**

- Use pandas `.describe()` for numerical stats
- Count unique values for categorical columns
- Calculate correlation matrix
- Identify missing values per column

---

### 8. **Chart Visualizations** (`components/chart-visualizations.tsx`)

**Purpose:** Display interactive charts and graphs  
**Status:** ⚠️ Needs investigation (likely uses Chart.js or Recharts)

**Backend should provide:**

- Chart data in JSON format
- Chart types (bar, line, scatter, histogram)
- Axis labels and titles
- Color schemes

---

### 9. **Model Recommendations** (`components/model-recommendations.tsx`)

**Purpose:** Suggest ML models based on dataset characteristics  
**Status:** ✅ UI complete, uses dummy models

#### Current Recommendations:

1. **Random Forest** - 94% accuracy (Classification)
2. **XGBoost** - 91% accuracy (Regression)
3. **Logistic Regression** - 87% accuracy (Classification)

#### Dummy Data:

```typescript
{
  name: "Random Forest",
  type: "Classification",
  accuracy: "94%",
  reason: "Best for handling mixed data types..."
}
```

**Backend should:**

- Analyze dataset characteristics (size, types, target variable)
- Recommend 3-5 appropriate models
- Provide accuracy estimates
- Include reasoning for each recommendation
- Consider: problem type, data size, feature types, class balance

---

### 10. **LLM Chat Component** (`components/llm-chat.tsx`)

**Purpose:** Interactive AI chat for dataset Q&A  
**Status:** ✅ UI complete, fallback responses only

#### Features:

- Chat message history
- User/Assistant avatars
- Loading state while AI responds
- Auto-scroll to latest message
- File context (sends uploaded CSV with each message)

#### Backend Integration:

- **Endpoint:** `POST /api/chat/` ⚠️ **TO BE CREATED**
- **Request Format:**
  ```javascript
  FormData:
    - file: <uploaded CSV file>
    - message: <user question>
  ```
- **Expected Response:**
  ```json
  {
    "response": "Based on your dataset, the correlation between...",
    "status": "success"
  }
  ```

#### Current Behavior:

- Shows fallback message: "I'm in demo mode, connect to backend..."
- Does not make real API calls

**Backend should:**

- Receive uploaded file + user message
- Use LLM with RAG (Retrieval Augmented Generation)
- Provide context about the dataset to LLM
- Generate intelligent responses
- Support follow-up questions
- Remember conversation context

---

### 11. **Chat Assistant** (`components/chat-assistant.tsx`)

**Purpose:** Floating AI assistant for general help  
**Status:** ✅ UI complete, random responses

#### Features:

- Floating button (bottom-right)
- Expandable chat window
- Pre-programmed responses
- Different from LLM Chat (this is for UI help)

#### Current Behavior:

- Returns random helpful messages
- Not connected to real AI

**Purpose vs LLM Chat:**

- **Chat Assistant:** General UI help and guidance
- **LLM Chat:** Dataset-specific analysis questions

---

### 12. **History Page** (`components/history-page.tsx`)

**Purpose:** Show past analysis records  
**Status:** ✅ UI complete, uses localStorage

#### Features:

- List of previous analyses
- File name, upload date, row/column count
- Click to reload past analysis
- Delete analysis option

#### Current Storage:

- **Location:** Browser `localStorage`
- **Key:** `ds-history`
- **Format:**
  ```json
  [
    {
      "id": "unique-id",
      "fileName": "sales_data.csv",
      "uploadDate": "2026-01-20T10:30:00Z",
      "rows": 1847,
      "columns": 12
    }
  ]
  ```

**What needs to be integrated:**

- Save analyses to Django database
- Retrieve user's analysis history from backend
- Associate analyses with user accounts
- Enable re-loading of past analyses

---

### 13. **Settings Page** (`components/settings-page.tsx`)

**Purpose:** User preferences and app information  
**Status:** ✅ Complete

#### Settings Available:

1. **Theme Selection:**

   - Light mode
   - Dark mode
   - System preference

2. **App Information:**
   - Version: 1.0.0
   - Organization: King Abdulaziz University
   - Developed by: Data Science Club

#### Theme Storage:

- **Location:** `localStorage`
- **Key:** `ds-theme`
- **Values:** `"light"`, `"dark"`, `"system"`

**No backend integration needed** (client-side only)

---

### 14. **Sidebar Component** (`components/sidebar.tsx`)

**Purpose:** Navigation menu  
**Status:** ✅ Complete

#### Menu Items:

1. Dashboard (home icon)
2. History (clock icon)
3. Settings (gear icon)
4. Logout button (bottom)

#### Features:

- Responsive (collapsible on mobile)
- Active page highlighting
- Animated hover effects
- KAU Data Science Club branding

**Logout Integration:**

- Calls `logout()` from `authService.ts`
- Clears JWT tokens from localStorage
- Redirects to login page

---

### 15. **Protected Route** (`components/protected-route.tsx`)

**Purpose:** Redirect unauthenticated users to login  
**Status:** ✅ Complete

#### How it works:

1. Checks for JWT token in localStorage
2. If token exists, show page content
3. If no token, redirect to `/login`

**Current Implementation:**

- Simple token existence check
- No token validation or expiry check

**What should be improved:**

- Validate token with backend
- Check token expiration
- Refresh expired tokens automatically

---

## 🔄 Data Flow & State Management

### Authentication Flow:

```
1. User enters credentials → Login Page
2. POST /api/auth/login/ → Django Backend
3. Receive JWT tokens → Store in localStorage
4. Redirect to Dashboard → Protected Route checks token
5. All API requests include JWT in header
```

### File Upload & Analysis Flow:

```
1. User uploads CSV → File Upload Component
2. Validate file (size, type) → Client-side
3. POST /analysis/dataset-analysis/ → Django Backend
4. Django processes file → Pandas, scikit-learn
5. Generate AI description → OpenAI/Anthropic API
6. Return analysis results → JSON response
7. Display in Dashboard → Multiple components
8. Save to history → LocalStorage (should be DB)
```

### Current State Management:

- **React `useState`** for component state
- **localStorage** for persistence:
  - JWT tokens (`access_token`, `refresh_token`)
  - Theme preference (`ds-theme`)
  - Analysis history (`ds-history`)
  - Remember me (`remember_me`)

**No global state management** (no Redux, Zustand, or Context API for data)

---

## 🔌 Backend Integration Points

### ⚠️ **Endpoints to Create in Django:**

#### 1. **Authentication Endpoints**

```python
# POST /api/auth/login/
@api_view(['POST'])
def login(request):
    # Validate credentials
    # Generate JWT tokens
    # Return access & refresh tokens

# POST /api/auth/refresh/
@api_view(['POST'])
def refresh_token(request):
    # Validate refresh token
    # Generate new access token
    # Return new access token
```

#### 2. **Dataset Analysis Endpoint** ⭐ **PRIORITY**

```python
# POST /analysis/dataset-analysis/
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def dataset_analysis(request):
    file = request.FILES['file']

    # 1. Parse CSV/Excel with pandas
    # 2. Generate dataset overview
    # 3. Perform EDA
    # 4. Generate AI description (OpenAI API)
    # 5. Recommend ML models
    # 6. Return comprehensive results

    return Response({
        'dataset_overview': {...},
        'dataset_description': "...",
        'exploratory_data_analysis': {...},
        'visualizations': [...],
        'recommended_models': [...]
    })
```

#### 3. **LLM Chat Endpoint**

```python
# POST /api/chat/
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def llm_chat(request):
    file = request.FILES['file']
    message = request.POST['message']

    # 1. Load dataset context
    # 2. Send to LLM with context
    # 3. Return AI response

    return Response({
        'response': "AI generated answer...",
        'status': 'success'
    })
```

#### 4. **History Endpoints**

```python
# GET /api/analysis/history/
# List user's past analyses

# GET /api/analysis/{id}/
# Retrieve specific analysis results

# DELETE /api/analysis/{id}/
# Delete an analysis
```

---

## 📊 Dummy Data Sources

### Current Dummy Data Location:

**File:** `services/analysisService.ts`

```typescript
export const DUMMY_DATA = {
  dataset_overview: {
    total_rows: 1847,
    total_columns: 12,
    missing_values: 23,
    data_types: {
      numerical: 8,
      categorical: 3,
      datetime: 1,
    },
  },
  dataset_description: "This dataset captures detailed...",
  exploratory_data_analysis: {
    statistics: [...]
  },
  visualizations: [...],
  recommended_models: [...]
}
```

### How Dummy Data is Used:

1. **File Upload:** After upload, waits 2 seconds then shows `DUMMY_DATA`
2. **Analysis Service:** Falls back to `DUMMY_DATA` if API request fails
3. **Individual Components:** Some have their own hardcoded dummy data

### When Backend is Connected:

- Remove or comment out `DEMO_MODE = true`
- API calls will hit real Django endpoints
- Fallback to dummy data only on errors

---

## 🎯 Integration Checklist

### Phase 1: Authentication

- [ ] Create Django JWT endpoints (`/api/auth/login/`, `/api/auth/refresh/`)
- [ ] Set `DEMO_MODE = false` in `authService.ts`
- [ ] Test login flow
- [ ] Test automatic token refresh
- [ ] Test logout

### Phase 2: Dataset Analysis ⭐ **CURRENT FOCUS**

- [ ] Create Django endpoint: `POST /analysis/dataset-analysis/`
- [ ] Implement file upload handler
- [ ] Add pandas for data analysis
- [ ] Integrate OpenAI/Anthropic for AI descriptions
- [ ] Return properly formatted JSON response
- [ ] Test with real CSV file
- [ ] Replace dummy data in frontend

### Phase 3: Chat & History

- [ ] Create LLM chat endpoint
- [ ] Implement RAG for dataset context
- [ ] Create history database models
- [ ] Create history API endpoints
- [ ] Connect frontend to history APIs

### Phase 4: Polish

- [ ] Add error handling
- [ ] Add loading states
- [ ] Implement export functionality
- [ ] Add data visualization generation
- [ ] Test all workflows end-to-end

---

## 📝 Notes for Backend Integration

### Environment Variables Needed:

```env
# Django settings
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database
DATABASE_URL=sqlite:///db.sqlite3

# CORS (for frontend on port 3000)
CORS_ALLOWED_ORIGINS=http://localhost:3000

# LLM API Keys
OPENAI_API_KEY=sk-...
# OR
ANTHROPIC_API_KEY=sk-ant-...

# JWT Settings
JWT_SECRET_KEY=your-jwt-secret
JWT_ACCESS_TOKEN_LIFETIME=15  # minutes
JWT_REFRESH_TOKEN_LIFETIME=7  # days
```

### Python Packages Needed:

```txt
django
djangorestframework
djangorestframework-simplejwt
django-cors-headers
pandas
numpy
scikit-learn
openai  # or anthropic
openpyxl  # for Excel files
```

### CORS Configuration:

Django must allow requests from `http://localhost:3000` (Next.js dev server)

```python
# settings.py
INSTALLED_APPS = [
    'corsheaders',
    ...
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    ...
]

CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
]
```

---

## 🔍 Quick Reference

| Component             | File                                   | Backend Endpoint                   | Status               |
| --------------------- | -------------------------------------- | ---------------------------------- | -------------------- |
| Login                 | `app/login/page.tsx`                   | `POST /api/auth/login/`            | ⚠️ Demo mode         |
| File Upload           | `components/file-upload.tsx`           | `POST /analysis/dataset-analysis/` | ⚠️ Not connected     |
| Dataset Overview      | `components/dataset-overview.tsx`      | Part of analysis response          | ❌ Uses dummy data   |
| Dataset Description   | `components/dataset-description.tsx`   | Part of analysis response          | ❌ Uses dummy data   |
| EDA Results           | `components/eda-results.tsx`           | Part of analysis response          | ❌ Uses dummy data   |
| Model Recommendations | `components/model-recommendations.tsx` | Part of analysis response          | ❌ Uses dummy data   |
| LLM Chat              | `components/llm-chat.tsx`              | `POST /api/chat/`                  | ⚠️ Fallback only     |
| History               | `components/history-page.tsx`          | `GET /api/analysis/history/`       | ❌ localStorage only |

---

**End of Documentation**

_This file will be updated as backend integration progresses._
