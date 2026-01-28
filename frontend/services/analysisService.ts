/**
 * =============================================================================
 * ANALYSIS SERVICE - Dataset Upload and AI-Powered Analysis
 * =============================================================================
 *
 * This service handles all dataset analysis operations including:
 * - Dataset upload and description generation
 * - Exploratory Data Analysis (EDA)
 * - Visualization generation
 * - Model recommendations
 *
 * IMPORTANT: All endpoints automatically include JWT authentication via apiClient
 * See authService.ts for details on how JWT tokens are managed.
 *
 * =============================================================================
 */

import apiClient from "./authService";

// Dummy data for development/testing (used as fallback if API fails)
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
  dataset_description:
    "This dataset captures detailed individual performance statistics for a selection of professional basketball players, likely from a specific season. It provides a comprehensive look at how players contribute across various aspects of the game, including scoring, shooting, rebounding, and playmaking, offering insights into individual player effectiveness.",
  exploratory_data_analysis: {
    statistics: [
      {
        column: "age",
        mean: 45.2,
        median: 42,
        std_dev: 12.5,
        min: 18,
        max: 95,
      },
      {
        column: "income",
        mean: 65400,
        median: 58000,
        std_dev: 28900,
        min: 22000,
        max: 185000,
      },
      {
        column: "score",
        mean: 7.8,
        median: 8.1,
        std_dev: 1.3,
        min: 3.2,
        max: 9.9,
      },
    ],
  },
  visualizations: [
    {
      type: "bar",
      title: "Age Distribution",
      data: [],
    },
    {
      type: "line",
      title: "Score Trend Over Time",
      data: [],
    },
  ],
  recommended_models: [
    {
      name: "Random Forest",
      type: "Classification",
      accuracy: 94,
      description:
        "Best for handling mixed data types and capturing non-linear relationships",
    },
    {
      name: "XGBoost",
      type: "Regression",
      accuracy: 91,
      description:
        "Excellent for structured data with strong predictive performance",
    },
    {
      name: "Logistic Regression",
      type: "Classification",
      accuracy: 87,
      description:
        "Interpretable model suitable for binary classification tasks",
    },
  ],
};

/**
 * =============================================================================
 * UPLOAD DATASET - Upload File and Get AI-Generated Analysis
 * =============================================================================
 *
 * Uploads a dataset file and receives comprehensive AI-powered analysis including:
 * - Dataset metrics (rows, columns, data types, missing values)
 * - AI-generated description of the dataset
 * - Key insights from the data
 * - Data quality assessment
 * - Recommendations for next steps
 *
 * DJANGO ENDPOINT:
 * ---------------
 * POST /analysis/dataset-analysis/
 *
 * Request Headers:
 * {
 *   "Content-Type": "multipart/form-data"
 * }
 *
 * Request Body (FormData):
 * ------------------------
 * file: <File object>  // Any pandas-compatible file (CSV, Excel, JSON, Parquet, etc.)
 *
 * Expected Response (200 OK):
 * {
 *   "status": "success",
 *   "timestamp": "2026-01-21T10:30:00.000Z",
 *   "filename": "sales_data.csv",
 *   "file_type": ".csv",
 *   "dataset_description": "AI-generated natural language description...",
 *   "key_insights": ["Insight 1", "Insight 2", ...],
 *   "data_quality": {
 *     "completeness": "Statement about missing values",
 *     "potential_issues": ["Issue 1", "Issue 2"]
 *   },
 *   "recommendations": ["Recommendation 1", "Recommendation 2", ...],
 *   "metrics": {
 *     "total_rows": 1847,
 *     "total_columns": 12,
 *     "column_names": ["col1", "col2", ...],
 *     "column_types": {"col1": "int64", "col2": "object", ...},
 *     "missing_values": {"col1": 0, "col2": 5, ...},
 *     "total_missing": 23,
 *     "memory_usage_mb": 2.5,
 *     "numeric_columns": ["col1", "col3", ...],
 *     "categorical_columns": ["col2", "col4", ...]
 *   }
 * }
 *
 * =============================================================================
 */
export const uploadDataset = async (file: File) => {
  try {
    console.log(
      `[Analysis Service] Uploading file: ${file.name} (${(
        file.size / 1024
      ).toFixed(2)} KB)`
    );

    // Create FormData to send file
    const formData = new FormData();
    formData.append("file", file);

    // Send request to Django backend
    const response = await apiClient.post(
      "/api/analysis/dataset-analysis/",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    console.log("[Analysis Service] Analysis successful:", response.data);
    return { success: true, data: response.data };
  } catch (error: any) {
    console.error("[Analysis Service] Upload error:", error);

    // Check if it's a network error or backend is down
    if (error.response) {
      // Backend responded with an error
      console.error("[Analysis Service] Backend error:", error.response.data);
      return {
        success: false,
        error: error.response.data.error || "Backend processing failed",
        data: null,
      };
    } else if (error.request) {
      // Request was made but no response received
      console.error(
        "[Analysis Service] No response from backend - using fallback data"
      );
      return {
        success: false,
        error: "Backend server not responding. Using fallback data.",
        data: DUMMY_DATA,
      };
    } else {
      // Something else happened
      console.error("[Analysis Service] Request setup error:", error.message);
      return {
        success: false,
        error: error.message,
        data: DUMMY_DATA,
      };
    }
  }
};

// Get dataset description for existing analysis
export const getDatasetDescription = async (analysisId: string) => {
  try {
    const response = await apiClient.get(
      `/api/analysis/${analysisId}/description/`
    );
    return { success: true, data: response.data };
  } catch (error) {
    console.error("Failed to fetch dataset description:", error);

    // Fallback to dummy data
    return {
      success: true,
      data: {
        description: DUMMY_DATA.dataset_description,
      },
    };
  }
};

// Get full analysis results
export const getAnalysisResults = async (analysisId: string) => {
  try {
    const response = await apiClient.get(`/api/analysis/${analysisId}/`);
    return { success: true, data: response.data };
  } catch (error) {
    console.error("Failed to fetch analysis results:", error);

    // Fallback to dummy data
    return { success: true, data: DUMMY_DATA };
  }
};

/**
 * =============================================================================
 * AI CHAT ASSISTANT - Interactive Dataset Q&A
 * =============================================================================
 *
 * Send questions about the dataset to the AI assistant and receive intelligent
 * responses powered by LangChain and Gemini.
 *
 * DJANGO ENDPOINT:
 * ---------------
 * POST /analysis/ai-assistant/
 *
 * Request Headers:
 * {
 *   "Content-Type": "application/json"
 * }
 *
 * Request Body:
 * {
 *   "session_id": "uuid-from-dataset-analysis",  // Required: obtained from uploadDataset response
 *   "question": "What is the average age in the dataset?"  // Required: user's question
 * }
 *
 * Expected Response (200 OK):
 * {
 *   "status": "success",
 *   "timestamp": "2026-01-22T14:30:00.000Z",
 *   "session_id": "abc-123-def-456",
 *   "question": "What is the average age?",
 *   "answer": "The average age in the dataset is 42.5 years...",
 *   "reasoning_steps": [
 *     {
 *       "action": "python_repl_ast",
 *       "input": "df['age'].mean()",
 *       "observation": "42.5"
 *     }
 *   ],
 *   "dataset_info": {
 *     "rows": 1847,
 *     "columns": 12,
 *     "column_names": ["age", "income", ...]
 *   }
 * }
 *
 * Error Response (404 NOT FOUND - Session Expired):
 * {
 *   "error": "Session expired or invalid. Please upload your dataset again.",
 *   "session_id": "abc-123-def-456"
 * }
 *
 * Rate Limiting: 30 requests per minute
 *
 * =============================================================================
 */
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  reasoning_steps?: Array<{
    action: string;
    input: string;
    observation: string;
  }>;
}

export interface SendChatMessageParams {
  sessionId: string;
  question: string;
}

export interface ChatResponse {
  success: boolean;
  data?: {
    status: string;
    timestamp: string;
    session_id: string;
    question: string;
    answer: string;
    reasoning_steps: Array<{
      action: string;
      input: string;
      observation: string;
    }>;
    dataset_info: {
      rows: number;
      columns: number;
      column_names: string[];
    };
  };
  error?: string;
}

export const sendChatMessage = async ({
  sessionId,
  question,
}: SendChatMessageParams): Promise<ChatResponse> => {
  try {
    console.log(
      `[Chat Service] Sending question: "${question}" with session: ${sessionId}`
    );

    // Validate inputs
    if (!sessionId) {
      return {
        success: false,
        error: "No session ID provided. Please upload a dataset first.",
      };
    }

    if (!question || question.trim().length === 0) {
      return {
        success: false,
        error: "Question cannot be empty.",
      };
    }

    // Send request to Django AI Assistant endpoint
    const response = await apiClient.post("/api/analysis/ai-assistant/", {
      session_id: sessionId,
      question: question.trim(),
    });

    console.log("[Chat Service] Response received:", response.data);

    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    console.error("[Chat Service] Error:", error);

    // Handle different error scenarios
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;

      // Session expired or invalid
      if (status === 404) {
        return {
          success: false,
          error:
            errorData.error ||
            "Session expired. Please upload your dataset again.",
        };
      }

      // Rate limit exceeded
      if (status === 429) {
        return {
          success: false,
          error: "Too many requests. Please wait a moment and try again.",
        };
      }

      // Other backend errors
      return {
        success: false,
        error:
          errorData.error ||
          errorData.suggestion ||
          "Failed to get response from AI assistant.",
      };
    } else if (error.request) {
      return {
        success: false,
        error: "Backend server not responding. Please check your connection.",
      };
    } else {
      return {
        success: false,
        error: error.message || "An unexpected error occurred.",
      };
    }
  }
};

/**
 * =============================================================================
 * ANALYSIS HISTORY - Fetch User's Past Analyses
 * =============================================================================
 */

export interface AnalysisHistoryItem {
  id: string;
  filename: string;
  created_at: string;
  total_rows: number;
  total_columns: number;
  has_target: boolean;
  target_column: string | null;
}

export interface AnalysisHistoryResponse {
  count: number;
  analyses: AnalysisHistoryItem[];
}

/**
 * Get all past analyses for the authenticated user
 */
export const getAnalysisHistory = async (): Promise<{
  success: boolean;
  data?: AnalysisHistoryResponse;
  error?: string;
}> => {
  try {
    const response = await apiClient.get("/api/analysis/history/");

    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    console.error("[Analysis Service] Error fetching history:", error);

    if (error.response) {
      return {
        success: false,
        error:
          error.response.data?.error ||
          "Failed to fetch analysis history. Please try again.",
      };
    } else if (error.request) {
      return {
        success: false,
        error: "Backend server not responding. Please check your connection.",
      };
    } else {
      return {
        success: false,
        error: error.message || "An unexpected error occurred.",
      };
    }
  }
};

/**
 * Get detailed analysis data for a specific analysis ID
 */
export const getAnalysisDetail = async (
  analysisId: string
): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> => {
  try {
    const response = await apiClient.get(`/api/analysis/detail/${analysisId}/`);

    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    console.error("[Analysis Service] Error fetching analysis detail:", error);

    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data || {};

      if (status === 404) {
        return {
          success: false,
          error:
            "Analysis not found or you do not have permission to access it.",
        };
      }

      return {
        success: false,
        error:
          errorData.error ||
          "Failed to fetch analysis details. Please try again.",
      };
    } else if (error.request) {
      return {
        success: false,
        error: "Backend server not responding. Please check your connection.",
      };
    } else {
      return {
        success: false,
        error: error.message || "An unexpected error occurred.",
      };
    }
  }
};
