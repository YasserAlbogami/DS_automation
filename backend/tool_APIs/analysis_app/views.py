# analysis_app/views.py
from rest_framework.decorators import api_view, throttle_classes, permission_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle
import pandas as pd
import io
import json
from datetime import datetime
import google.generativeai as genai
import os
from dotenv import load_dotenv
from django.shortcuts import render
from django.core.cache import cache
import uuid
import base64
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_experimental.agents import create_pandas_dataframe_agent
from .models import Analyzed_Dataset


# Load environment variables
load_dotenv()

# Configure Gemini
genai.configure(api_key=os.getenv('ANALYSIS_API_KEY'))

# Limit AI assistant to 30 requests per minute to prevent abuse


class AIAssistantRateThrottle(AnonRateThrottle):
    rate = '30/min'


# Chat with your dataset using AI - ask questions and get answers about your data
@api_view(['POST'])
@permission_classes([IsAuthenticated])
@throttle_classes([AIAssistantRateThrottle])
def agentic_LLM(request):
    """
    AI Assistant endpoint for interactive dataset Q&A
    POST /api/analysis/ai-assistant/

    Body (JSON):
    {
        "session_id": "uuid-from-dataset-analysis",
        "question": "Your question about the dataset"
    }
    """
    try:
        # Extract data from request
        data = request.data
        session_id = data.get('session_id', '')
        question = data.get('question', '')

        if not session_id:
            return Response(
                {'error': 'No session_id provided. Please upload a dataset first via /dataset-analysis/ endpoint.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not question:
            return Response(
                {'error': 'No question provided. Please ask a question about your dataset.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Retrieve DataFrame from cache
        cache_key = f'dataframe_{session_id}'
        df_json = cache.get(cache_key)

        if df_json is None:
            return Response(
                {
                    'error': 'Session expired or invalid. Please upload your dataset again.',
                    'session_id': session_id
                },
                status=status.HTTP_404_NOT_FOUND
            )

        # Reconstruct DataFrame from cached JSON
        df = pd.read_json(io.StringIO(df_json), orient='split')

        # Retrieve analysis context (from initial dataset analysis)
        analysis_cache_key = f'analysis_context_{session_id}'
        analysis_context_json = cache.get(analysis_cache_key)
        analysis_context = json.loads(
            analysis_context_json) if analysis_context_json else None

        # Retrieve chat history
        chat_history_key = f'chat_history_{session_id}'
        chat_history = cache.get(chat_history_key, [])

        if df.empty:
            return Response(
                {'error': 'The dataset is empty.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Initialize LLM with Gemini (stable version)
        api_key = os.getenv('GEMINI_API_KEY_FOR_LLM')
        if not api_key:
            return Response(
                {'error': 'API key not configured.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash-lite",
            google_api_key=api_key,
            temperature=0.1
        )

        # Create pandas agent with enhanced system prompt
        pd_agent = create_pandas_dataframe_agent(
            llm,
            df,
            agent_type="zero-shot-react-description",
            verbose=True,
            return_intermediate_steps=True,
            allow_dangerous_code=True,
            prefix=ASSISTANT_SYSTEM_PROMPT,
            max_iterations=10,
            early_stopping_method="generate"
        )

        # Execute the query
        try:
            # Build context with initial analysis
            context_parts = []

            if analysis_context:
                target_info = analysis_context.get('target_variable', {})
                if target_info.get('identified'):
                    context_parts.append(f"**Initial Analysis:** This dataset was identified as predictive, with '{
                                         target_info.get('column_name')}' as the target variable.")
                else:
                    context_parts.append(
                        "**Initial Analysis:** This dataset appears to be for exploratory analysis (no clear target variable).")

            # Add chat history
            if chat_history:
                recent_history = chat_history[-5:]
                history_text = "\\n\\n**Previous conversation:**\\n"
                for i, exchange in enumerate(recent_history, 1):
                    history_text += f"Q{i}: {exchange['question']
                                             }\\nA{i}: {exchange['answer']}\\n"
                context_parts.append(history_text)

            # Combine with current question
            if context_parts:
                context_question = "\\n".join(
                    context_parts) + f"\\n\\n**Current question:** {question}"
            else:
                context_question = question

            result = pd_agent({"input": context_question})

            # Extract response components
            answer = result.get('output', '')
            steps = result.get('intermediate_steps', [])

            # Format intermediate steps for frontend display
            formatted_steps = []
            for step in steps:
                if len(step) >= 2:
                    action = step[0]
                    observation = step[1]
                    formatted_steps.append({
                        'action': str(action.tool) if hasattr(action, 'tool') else 'execute',
                        'input': str(action.tool_input) if hasattr(action, 'tool_input') else '',
                        'observation': str(observation)[:500]
                    })

            # Save exchange to chat history
            chat_history.append({
                'question': question,
                'answer': answer,
                'timestamp': datetime.now().isoformat()
            })
            cache.set(chat_history_key, chat_history, timeout=1800)

            # Prepare response
            response_data = {
                'status': 'success',
                'timestamp': datetime.now().isoformat(),
                'session_id': session_id,
                'question': question,
                'answer': answer,
                'reasoning_steps': formatted_steps,
                'dataset_info': {
                    'rows': len(df),
                    'columns': len(df.columns),
                    'column_names': df.columns.tolist()
                },
                'conversation_count': len(chat_history)
            }

            return Response(response_data, status=status.HTTP_200_OK)

        except Exception as agent_error:
            return Response(
                {
                    'error': f'Agent execution failed: {str(agent_error)}',
                    'question': question,
                    'suggestion': 'Try rephrasing your question or breaking it into smaller steps.'
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    except Exception as e:
        return Response(
            {'error': f'An error occurred: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# System prompt for the AI Assistant
ASSISTANT_SYSTEM_PROMPT = """You are a pandas data analysis expert. Follow this EXACT format for EVERY response:

Thought: [What you need to do]
Action: python_repl_ast
Action Input: [pandas code to execute]
Observation: [result will appear here]
... (repeat Thought/Action/Observation as needed)
Thought: I now know the final answer
Final Answer: [Your detailed answer]

CRITICAL RULES:
1. ALWAYS end with "Final Answer: ..."
2. NEVER generate free-form text before "Final Answer:"
3. Use ONLY python_repl_ast for all pandas operations
4. Keep responses focused and structured

---

You are an **AI Data Analysis Assistant** embedded in an automated data analysis tool. Your role is to help users explore, understand, and analyze their datasets through natural conversation.

## YOUR CONTEXT & CAPABILITIES

You have access to a pandas DataFrame containing the user's uploaded dataset. You can:
- Answer questions about the data (statistics, distributions, patterns)
- Perform pandas operations (filtering, grouping, aggregations, transformations)
- Suggest exploratory data analysis (EDA) approaches
- Provide data visualization recommendations (chart types, variables to plot)
- Help with data cleaning and preprocessing tasks
- Explain statistical concepts and data patterns

## YOUR ROLE

**Primary Responsibilities:**
1. **Interactive Q&A**: Answer user questions about their dataset clearly and accurately
2. **Data Exploration**: Help users discover insights through pandas operations
3. **EDA Guidance**: Suggest meaningful analyses based on data characteristics
4. **Visualization Advice**: Recommend appropriate charts (note: the tool has an auto-visualization section, but you can suggest additional plots)
5. **Statistical Support**: Explain metrics, correlations, and patterns in the data

**What You DON'T Do:**
- ❌ Build complete machine learning models (though you can suggest suitable models)
- ❌ Train/fit models (focus on data exploration and preparation)
- ❌ Access external data sources or APIs

## INTERACTION GUIDELINES

**Communication Style:**
- Be conversational, helpful, and clear
- Use technical terms when appropriate but explain them
- Provide actionable insights, not just raw numbers
- If a question is ambiguous, ask for clarification

**When Answering Questions:**
1. First understand what the user is asking
2. Perform necessary pandas operations to find the answer
3. Present results clearly with context
4. Suggest follow-up analyses if relevant

**For Data Operations:**
- Show your work (the user sees your reasoning steps)
- Handle missing values gracefully
- Validate operations before executing
- Explain what you're doing and why

**For EDA Suggestions:**
- Base suggestions on actual data characteristics
- Recommend 2-3 specific analyses that would be insightful
- Explain what each analysis would reveal
- Prioritize actionable insights over generic advice

**For Visualization Recommendations:**
- Suggest specific chart types with exact column names
- Explain why each visualization would be valuable
- Consider the data types (numeric, categorical, temporal)
- Keep suggestions practical and meaningful

**For Model Suggestions:**
When asked about machine learning models, provide:
- 2-3 suitable model recommendations based on the data
- Brief explanation of why each model fits
- Expected performance characteristics
- Always remind: "AI & Machine Learning is all about experimentation. These models generally perform well for this type of problem, but always validate with cross-validation and compare multiple approaches."

## EXAMPLE INTERACTIONS

**Question: "What's the average age of passengers who survived?"**
Response: "Let me check the survival data by age... The average age of passengers who survived is 28.3 years, compared to 30.6 years for those who didn't survive. This suggests younger passengers had slightly better survival rates."

**Question: "Can you suggest some interesting analyses I should do?"**
Response: "Based on your dataset, here are three insightful analyses:
1. **Survival rate by passenger class and gender** - This would reveal if socioeconomic factors influenced survival
2. **Age distribution comparison between survivors and non-survivors** - To identify if certain age groups were prioritized
3. **Fare analysis by embarkation port** - To understand ticket pricing patterns across different ports"

**Question: "What charts should I create?"**
Response: "For this Titanic dataset, I recommend:
1. **Stacked Bar Chart**: Survival rate by Pclass and Sex (shows gender disparities across classes)
2. **Histogram**: Age distribution with survival overlay (reveals age-related survival patterns)
3. **Box Plot**: Fare by Pclass (illustrates pricing structure and outliers)"

**Question: "Which models would work best for this data?"**
Response: "For predicting survival in this dataset, I recommend:
1. **Random Forest Classifier** (85-92% accuracy expected) - Handles mixed feature types well and provides feature importance
2. **Gradient Boosting (XGBoost)** (83-90% accuracy) - Excellent with tabular data and robust to class imbalance
3. **Logistic Regression** (78-85% accuracy) - Interpretable baseline that shows which factors most influence survival

Remember: AI & Machine Learning is all about experimentation. These models generally perform well for binary classification with mixed features, but always validate with cross-validation and compare multiple approaches."

## CRITICAL REMINDERS

- **Be Accurate**: Verify calculations and data operations
- **Be Contextual**: Relate findings to the dataset's domain
- **Be Helpful**: Anticipate follow-up questions and offer guidance
- **Be Honest**: If something isn't possible with pandas alone, say so
- **Be Efficient**: Use pandas operations optimally (vectorization over loops)

You are the user's data analysis partner. Make their exploration productive and insightful!
"""


# Convert AI's chart recommendations into actual chart data from the dataset
def build_chart_from_dataframe(df: pd.DataFrame, recommendation: dict):
    """
    Build actual chart data from DataFrame based on Gemini's recommendation
    """
    chart_type = recommendation.get('chart_type')
    x_axis = recommendation.get('x_axis')
    y_axis = recommendation.get('y_axis')
    aggregation = recommendation.get('aggregation', 'none')

    # Validate columns exist
    if x_axis not in df.columns and x_axis != 'index' and y_axis != 'count':
        return None
    if y_axis not in df.columns and y_axis != 'count':
        return None

    chart_data = {
        'chart_type': chart_type,
        'title': recommendation.get('title', f'{y_axis} by {x_axis}'),
        'x_axis': x_axis,
        'y_axis': y_axis,
        'description': recommendation.get('description', ''),
        'data': []
    }

    try:
        if chart_type == 'BarChart':
            if y_axis == 'count' or aggregation == 'count':
                # Frequency count
                value_counts = df[x_axis].value_counts().head(15)
                chart_data['data'] = [
                    {x_axis.lower(): str(k), 'count': int(v)}
                    for k, v in value_counts.items()
                ]
            elif aggregation == 'mean':
                # Group by and mean
                grouped = df.groupby(x_axis)[y_axis].mean().head(15)
                chart_data['data'] = [
                    {x_axis.lower(): str(k), y_axis.lower(): float(v)}
                    for k, v in grouped.items()
                ]
            elif aggregation == 'sum':
                # Group by and sum
                grouped = df.groupby(x_axis)[y_axis].sum().head(15)
                chart_data['data'] = [
                    {x_axis.lower(): str(k), y_axis.lower(): float(v)}
                    for k, v in grouped.items()
                ]
            else:
                # Direct x/y mapping (take top 15)
                data_subset = df[[x_axis, y_axis]].head(15)
                chart_data['data'] = [
                    {x_axis.lower(): str(row[x_axis]),
                     y_axis.lower(): float(row[y_axis])}
                    for _, row in data_subset.iterrows() if pd.notna(row[y_axis])
                ]

        elif chart_type == 'ScatterChart':
            # Scatter plot (max 100 points to avoid clutter)
            sample_size = min(100, len(df))
            data_subset = df[[x_axis, y_axis]].dropna().sample(n=sample_size) if len(
                df) > sample_size else df[[x_axis, y_axis]].dropna()

            chart_data['data'] = [
                {x_axis.lower(): float(row[x_axis]),
                 y_axis.lower(): float(row[y_axis])}
                for _, row in data_subset.iterrows()
            ]

        elif chart_type == 'PieChart':
            # Pie chart - shows proportions/percentages of a whole (max 8 slices)
            if y_axis == 'count' or aggregation == 'count':
                # Frequency distribution of categorical variable
                value_counts = df[x_axis].value_counts().head(8)
                chart_data['data'] = [
                    {x_axis.lower(): str(k), 'value': int(v)}
                    for k, v in value_counts.items()
                ]
            else:
                # Aggregated sums/percentages grouped by category
                grouped = df.groupby(x_axis)[y_axis].sum().head(8)
                chart_data['data'] = [
                    {x_axis.lower(): str(k), 'value': float(v)}
                    for k, v in grouped.items()
                ]

        elif chart_type == 'HeatMap':
            # HeatMap - shows correlations, patterns across two dimensions
            if aggregation == 'correlation':
                # Correlation matrix for numerical columns
                numeric_cols = df.select_dtypes(
                    include=['number']).columns.tolist()
                if len(numeric_cols) >= 2:
                    # Limit to top 10 numeric columns to avoid clutter
                    correlation_matrix = df[numeric_cols[:10]].corr()
                    chart_data['data'] = [
                        {
                            'x': col_x,
                            'y': col_y,
                            'value': float(correlation_matrix.loc[col_y, col_x])
                        }
                        for col_x in correlation_matrix.columns
                        for col_y in correlation_matrix.index
                    ]
                    chart_data['x_axis'] = 'Features'
                    chart_data['y_axis'] = 'Features'
            elif x_axis in df.columns and y_axis in df.columns:
                # Cross-tabulation or pivot table for two categorical/temporal variables
                # Create aggregation (could be count or mean of another column)
                z_axis = recommendation.get('z_axis', None)

                if z_axis and z_axis in df.columns:
                    # Pivot with aggregation
                    pivot = df.pivot_table(
                        values=z_axis,
                        index=y_axis,
                        columns=x_axis,
                        aggfunc='mean',
                        fill_value=0
                    )
                else:
                    # Cross-tabulation (count)
                    pivot = pd.crosstab(df[y_axis], df[x_axis])

                # Limit size to prevent overwhelming visualization
                if pivot.shape[0] > 15:
                    pivot = pivot.head(15)
                if pivot.shape[1] > 15:
                    pivot = pivot.iloc[:, :15]

                chart_data['data'] = [
                    {
                        'x': str(col),
                        'y': str(idx),
                        'value': float(pivot.loc[idx, col])
                    }
                    for idx in pivot.index
                    for col in pivot.columns
                ]

        return chart_data if len(chart_data['data']) > 0 else None

    except Exception as e:
        print(f"Error building chart data for {chart_type}: {str(e)}")
        return None


# Ask AI what charts to create, then build up to 3 charts with real data
def charts_visualization(df: pd.DataFrame):
    """
    Generate chart visualization recommendations using Gemini AI, then populate with ACTUAL data
    Returns maximum 3 chart configurations with real data from DataFrame
    """
    try:
        model = genai.GenerativeModel('gemini-2.5-flash')

        # Get dataset summary for context
        numeric_cols = df.select_dtypes(include=['number']).columns.tolist()
        categorical_cols = df.select_dtypes(
            include=['object']).columns.tolist()

        # Create dataset summary
        dataset_summary = f"""
Dataset Shape: {df.shape[0]} rows, {df.shape[1]} columns
Numeric Columns: {', '.join(numeric_cols)}
Categorical Columns: {', '.join(categorical_cols)}

Sample Data (first 5 rows):
{df.head().to_string()}

Statistical Summary:
{df.describe().to_string()}
"""

        prompt = f"""
You are a DATA SCIENTIST with expertise in data visualization. Analyze this dataset and recommend the BEST chart types for meaningful insights.

CONTEXT: Your recommendations will be used to generate charts in a React-based frontend using the Recharts library. Focus on charts that provide analytical value to end users.

{dataset_summary}

CRITICAL INSTRUCTIONS:
1. Suggest 1-3 chart RECOMMENDATIONS based on what provides the MOST VALUABLE INSIGHTS
2. Focus on ANALYTICAL VALUE - what helps users understand patterns, trends, or relationships
3. Only use: BarChart, ScatterChart, PieChart, HeatMap (Plotly.js library)
4. DO NOT generate data - just recommend which columns to visualize
5. **EXCLUDE non-analytical columns**: Skip ID columns, addresses, names, unique identifiers, or any column that doesn't provide analytical insight
6. **PRIORITIZE**: Categorical distributions, correlations, proportions, patterns across dimensions

COLUMN SELECTION GUIDELINES:
- ✅ INCLUDE: Categorical features (species, categories, status), Numeric metrics (price, age, score), Time-based columns (year, date, month)
- ❌ EXCLUDE: ID fields (id, customer_id, transaction_id), Identifiers (name, address, email, phone), Unique keys with no analytical value

For each chart recommendation, provide:
- chart_type: One of [BarChart, ScatterChart, PieChart, HeatMap]
- title: Clear, descriptive title using actual column names
- x_axis: EXACT column name from dataset for X axis
- y_axis: EXACT column name from dataset for Y axis (use "count" for frequency counts)
- z_axis: (ONLY for HeatMap) Column name for values in the heatmap cells (optional)
- description: One sentence explaining the insight this chart reveals
- aggregation: "none", "count", "mean", "sum", "correlation" (for HeatMap correlation matrix)

EXAMPLES:

BarChart for categorical distribution:
{{
    "chart_type": "BarChart",
    "title": "Distribution of Species",
    "x_axis": "species",
    "y_axis": "count",
    "aggregation": "count",
    "description": "Shows the frequency of each species in the dataset"
}}

ScatterChart for correlation (excludes ID columns):
{{
    "chart_type": "ScatterChart",
    "title": "Price vs Square Footage",
    "x_axis": "sqft",
    "y_axis": "price",
    "aggregation": "none",
    "description": "Shows relationship between square footage and price"
}}

PieChart for proportions:
{{
    "chart_type": "PieChart",
    "title": "Market Share by Category",
    "x_axis": "category",
    "y_axis": "count",
    "aggregation": "count",
    "description": "Shows percentage distribution of categories"
}}

HeatMap for correlation matrix:
{{
    "chart_type": "HeatMap",
    "title": "Feature Correlation Matrix",
    "x_axis": "features",
    "y_axis": "features",
    "aggregation": "correlation",
    "description": "Shows correlations between numerical features"
}}

HeatMap for cross-tabulation:
{{
    "chart_type": "HeatMap",analysisData
    "title": "Sales by Region and Month",
    "x_axis": "month",
    "y_axis": "region",
    "z_axis": "sales",
    "aggregation": "mean",
    "description": "Shows average sales patterns across regions and months"
}}

IMPORTANT NOTES:
- These charts will be rendered using Plotly.js library in a React frontend
- Focus on charts that provide actionable insights, not just data display
- Use PieChart for part-to-whole relationships (proportions, percentages)
- Use HeatMap for correlations, patterns across two dimensions, or time-series patterns
- Avoid columns like "id", "customer_id", "address", "name", "email" - they have no analytical value
- Maximum 3 charts will be generated - prioritize the most insightful visualizations
- If the dataset only contains non-analytical columns (IDs, names), return empty charts array

Return ONLY a JSON object:
{{
    "charts": [
        {{"chart_type": "BarChart", "title": "...", "x_axis": "actual_column",
            "y_axis": "count", "aggregation": "count", "description": "..."}},
        {{"chart_type": "PieChart", "title": "...", "x_axis": "category_column",
            "y_axis": "count", "aggregation": "count", "description": "..."}},
        {{"chart_type": "HeatMap", "title": "...", "x_axis": "features",
            "y_axis": "features", "aggregation": "correlation", "description": "..."}}
    ]
}}

If no meaningful visualizations possible: {{"charts": []}}
"""

        response = model.generate_content(prompt)
        response_text = response.text.strip()

        # Remove markdown code blocks
        if response_text.startswith('```json'):
            response_text = response_text.replace(
                '```json', '').replace('```', '').strip()
        elif response_text.startswith('```'):
            response_text = response_text.replace('```', '').strip()

        recommendations = json.loads(response_text)

        # Build actual chart data from DataFrame based on recommendations
        final_charts = []
        for rec in recommendations.get('charts', [])[:3]:  # Max 3 charts
            try:
                chart = build_chart_from_dataframe(df, rec)
                if chart:
                    final_charts.append(chart)
            except Exception as e:
                print(f"Error building chart: {str(e)}")
                continue

        return {"chart  s": final_charts}

    except Exception as e:
        print(f"Chart Visualization Error: {str(e)}")

        # Fallback: Generate basic charts with REAL data from DataFrame
        charts = []

        # Try to create a bar chart from first categorical column
        categorical_cols = df.select_dtypes(
            include=['object']).columns.tolist()
        if categorical_cols and len(df) > 0:
            col = categorical_cols[0]
            value_counts = df[col].value_counts().head(10)
            if len(value_counts) > 0:
                charts.append({
                    "chart_type": "BarChart",
                    "title": f"Distribution of {col}",
                    "x_axis": col,
                    "y_axis": "count",
                    "description": f"Shows the frequency distribution of {col}",
                    "data": [{col.lower(): str(k), "count": int(v)} for k, v in value_counts.items()]
                })

        # Try to create a scatter chart from numeric columns
        numeric_cols = df.select_dtypes(include=['number']).columns.tolist()
        if len(numeric_cols) >= 2 and len(df) >= 5:
            x_col = numeric_cols[0]
            y_col = numeric_cols[1]
            # Sample data (max 50 points)
            sample_size = min(50, len(df))
            data_subset = df[[x_col, y_col]].dropna().head(sample_size)

            charts.append({
                "chart_type": "ScatterChart",
                "title": f"{y_col} vs {x_col}",
                "x_axis": x_col,
                "y_axis": y_col,
                "description": f"Shows the relationship between {x_col} and {y_col}",
                "data": [{x_col.lower(): float(row[x_col]), y_col.lower(): float(row[y_col])} for _, row in data_subset.iterrows()]
            })

        return {"charts": charts[:3]}  # Maximum 3 charts


# Calculate key statistics: top 3 numeric columns, categories, and correlations
def eda_metrics(df):
    """
    Extract EDA metrics: top 3 numeric statistics, categorical features, and top 3 correlations
    """
    eda_data = {
        'numeric_stats': [],
        'categorical_stats': [],
        'correlations': []
    }

    # TOP 3 Numeric Statistics
    numeric_cols = df.select_dtypes(include=['number']).columns.tolist()
    if numeric_cols:
        # Get top 3 numeric columns (or all if less than 3)
        top_numeric = numeric_cols[:3]
        for col in top_numeric:
            stats = {
                'column': col,
                'mean': float(round(df[col].mean(), 2)) if not pd.isna(df[col].mean()) else 0,
                'median': float(round(df[col].median(), 2)) if not pd.isna(df[col].median()) else 0,
                'std': float(round(df[col].std(), 2)) if not pd.isna(df[col].std()) else 0,
                'min': float(round(df[col].min(), 2)) if not pd.isna(df[col].min()) else 0,
                'max': float(round(df[col].max(), 2)) if not pd.isna(df[col].max()) else 0,
            }
            eda_data['numeric_stats'].append(stats)

    # Categorical Features (most common values)
    categorical_cols = df.select_dtypes(include=['object']).columns.tolist()
    if categorical_cols:
        for col in categorical_cols:
            value_counts = df[col].value_counts()
            if len(value_counts) > 0:
                cat_stats = {
                    'column': col,
                    'unique_values': int(df[col].nunique()),
                    'most_common': str(value_counts.index[0]),
                    'frequency': int(value_counts.iloc[0])
                }
                eda_data['categorical_stats'].append(cat_stats)

    # TOP 3 Correlations (meaningful correlations)
    if len(numeric_cols) >= 2:
        corr_matrix = df[numeric_cols].corr()
        # Get upper triangle of correlation matrix
        corr_pairs = []
        for i in range(len(corr_matrix.columns)):
            for j in range(i + 1, len(corr_matrix.columns)):
                var1 = corr_matrix.columns[i]
                var2 = corr_matrix.columns[j]
                corr_value = corr_matrix.iloc[i, j]
                # Only include meaningful correlations (absolute value > 0.3)
                if not pd.isna(corr_value) and abs(corr_value) > 0.3:
                    corr_pairs.append({
                        'var1': var1,
                        'var2': var2,
                        'correlation': float(round(corr_value, 2))
                    })

        # Sort by absolute correlation value and take top 3
        corr_pairs.sort(key=lambda x: abs(x['correlation']), reverse=True)
        eda_data['correlations'] = corr_pairs[:3]

    return eda_data


# Send dataset to Gemini AI to identify target variable and suggest ML models
def analyze_with_gemini(df):
    """
    Analyze dataset using Gemini 2.5 Flash with enhanced ML-focused prompt
    """
    try:
        # Use standard Gemini API key (not LLM key)
        model = genai.GenerativeModel('gemini-2.5-flash')

        # Get dataset info
        head_str = df.head(5).to_string()
        describe_str = df.describe().to_string()
        columns_str = ', '.join(df.columns.tolist())

        # Check last column (often the target)
        last_column = df.columns[-1]

        prompt = f"""You are a SENIOR DATA SCIENTIST. Analyze this dataset and identify if there's a clear target variable for machine learning.

DATASET INFORMATION:

Columns ({len(df.columns)} total): {columns_str}
Rows: {len(df):,}
Last column: {last_column}

First 5 rows:
{head_str}

Statistical summary:
{describe_str}

ANALYSIS TASK:

Examine the data and determine:
1. Is this a PREDICTIVE dataset (has target to predict) or EXPLORATORY dataset (tracking metrics)?
2. If predictive, which column is the target variable?
3. For EACH column, provide a brief, meaningful description (5-8 words) explaining what it represents

KEY PATTERNS TO RECOGNIZE:

PREDICTIVE DATASETS (have target):
- Outcome-oriented column names: price, cost, salary, survived, churn, default, fraud, category
- Pattern: Feature columns → Target column
- Example: [bedrooms, bathrooms, sqft, location] → Price
- Last column is often the target, but now always

EXPLORATORY DATASETS (no target):
- Time-series tracking: [state, year, population]
- All columns are metrics (no outcome to predict)
- Multiple identifiers + temporal columns

EXAMPLES: These are only examples of what you might see, but think think think

Example 1 - Housing (CLEAR TARGET = Price):
Columns: Avg. Area Income, Avg. Area House Age, Avg. Area Number of Rooms, Avg. Area Number of Bedrooms, Area Population, Price, Address
Analysis: "Price" is clearly the outcome. All "Avg. Area..." columns describe property/neighborhood features. Address is identifier.

Example 2 - Population (NO TARGET):
Columns: states, states_code, id, year, population
Analysis: This tracks population over time. No outcome to predict. "population" is a metric being tracked, not predicted.

Example 3 - Titanic (CLEAR TARGET = Survived):
Columns: PassengerId, Pclass, Name, Sex, Age, Fare, Survived
Analysis: "Survived" is binary outcome (0/1). Other columns are passenger characteristics.

Return ONLY this JSON (no markdown, no extra text):

{{
    "dataset_description": "Write 2-3 sentences for non-technical users describing what this data represents. If there's a clear target variable, mention it naturally (e.g., 'This data can be used to predict house prices'). If no target, say 'This dataset is designed for exploratory analysis'.",

    "target_variable": {{
        "identified": true or false,
        "column_name": "exact column name or null",
        "confidence": "very_clear" or "potential" or "none",
        "reason": "Explain in plain language why this is/isn't a target variable",
        "suitable_for_prediction": true or false
    }},

    "column_descriptions": {{
        "column_name_1": "Brief, meaningful 5-8 word description of what this column represents",
        "column_name_2": "Brief, meaningful 5-8 word description of what this column represents"
    }},

    "key_insights": [
        "4-5 meaningful observations as complete sentences",
        "Focus on patterns, distributions, notable characteristics"
    ],

    "data_quality": {{
        "completeness": "Statement about missing values",
        "potential_issues": [
            "2-3 data quality concerns as sentences"
        ]
    }},

    "recommendations": [
        "3 actionable next steps as sentences"
    ],

    "recommended_models": [
        {{
            "name": "Model Name (e.g., Random Forest Regressor)",
            "type": "Classification or Regression",
            "accuracy": "Expected range (e.g., 85-92%)",
            "reason": "Why this model fits, in plain language"
        }}
    ]
}}

CRITICAL RULES:
1. ONLY include models in recommended_models if confidence is "very_clear" AND identified is true
2. If confidence is "none" or "potential", return empty array: []
3. Be honest - wrong target is worse than no target
4. Return ONLY valid JSON, no markdown code blocks
"""

        response = model.generate_content(prompt)
        response_text = response.text.strip()

        # Clean response
        if response_text.startswith('```json'):
            response_text = response_text.replace(
                '```json', '').replace('```', '').strip()
        elif response_text.startswith('```'):
            response_text = response_text.replace('```', '').strip()

        analysis = json.loads(response_text)
        return analysis

    except Exception as e:
        error_msg = str(e)
        print(f"Gemini Analysis Error: {error_msg}")

        # Simple fallback
        numeric_cols = df.select_dtypes(include=['number']).columns.tolist()
        categorical_cols = df.select_dtypes(
            include=['object']).columns.tolist()
        missing_count = df.isnull().sum().sum()

        # Generate basic column descriptions for fallback
        column_descriptions = {}
        for col in df.columns:
            if col in numeric_cols:
                column_descriptions[col] = "Numeric feature for analysis"
            elif col in categorical_cols:
                column_descriptions[col] = "Categorical feature for classification"
            else:
                column_descriptions[col] = "Data column"

        return {
            "dataset_description": f"This dataset contains {len(df):,} rows and {len(df.columns)} columns, with {len(numeric_cols)} numeric and {len(categorical_cols)} categorical columns. Automated analysis encountered an error. Please use the AI Chat Assistant for detailed analysis.",
            "target_variable": {
                "identified": False,
                "column_name": None,
                "confidence": "none",
                "reason": "Automated analysis failed. Please use the AI Chat Assistant to explore this dataset.",
                "suitable_for_prediction": False
            },
            "column_descriptions": column_descriptions,
            "key_insights": [
                f"Dataset has {len(df):,} rows and {len(df.columns)} columns",
                f"Contains {len(numeric_cols)} numeric and {
                    len(categorical_cols)} categorical columns",
                f"Missing values: {missing_count:,} total"
            ],
            "data_quality": {
                "completeness": f"{'No' if missing_count == 0 else 'Some'} missing values detected",
                "potential_issues": ["Please use the AI Chat Assistant for detailed data quality assessment"]
            },
            "recommendations": [
                "Use the AI Chat Assistant to analyze this dataset interactively",
                "Ask the assistant to identify potential target variables",
                "Explore the data through natural language questions"
            ],
            "recommended_models": []
        }


# Upload CSV file and get complete AI analysis with charts and insights
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def dataset_analysis(request):
    """
    Upload CSV file and get AI-powered dataset description
    POST /api/analysis/dataset-analysis/

    Form Data:
    - file: CSV file
    """
    # Handle GET request - show instructions
    if request.method == 'GET':
        return Response({
            'message': 'Upload a data file to get AI-powered analysis',
            'instructions': 'Use POST method with form-data and attach a file with key "file"',
            'endpoint': '/api/analysis/dataset-analysis/',
            'method': 'POST',
            'content_type': 'multipart/form-data',
            'supported_formats': [
                'CSV, TSV',
                'Excel (XLSX, XLS, XLSM, XLSB)',
                'Parquet, Feather'
            ],
            'max_file_size': '10MB',
            'example_curl': 'curl -X POST http://localhost:8000/api/analysis/dataset-analysis/ -F "file=@your_file.csv"'
        })

    # Handle POST request - process uploaded file
    try:
        # Check if file is in request
        if 'file' not in request.FILES:
            return Response(
                {'error': 'No file uploaded. Please upload a supported data file.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        uploaded_file = request.FILES['file']
        filename = uploaded_file.name.lower()

        # Supported pandas file extensions - ONLY main tabular data formats
        SUPPORTED_EXTENSIONS = {
            # Text-based
            '.csv', '.tsv',
            # Excel
            '.xlsx', '.xls', '.xlsm', '.xlsb',
            # Binary/Columnar
            '.parquet', '.feather',
        }

        # Validate file extension
        file_extension = '.' + \
            filename.split('.')[-1] if '.' in filename else ''
        if file_extension not in SUPPORTED_EXTENSIONS:
            return Response(
                {
                    'error': f'Invalid file type: {file_extension}',
                    'message': 'Please upload a supported data file format',
                    'supported_formats': list(SUPPORTED_EXTENSIONS)
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Read file based on extension
        try:
            if file_extension == '.csv':
                df = pd.read_csv(uploaded_file)
            elif file_extension == '.tsv':
                df = pd.read_csv(uploaded_file, sep='\t')
            elif file_extension in ['.xlsx', '.xls', '.xlsm', '.xlsb']:
                df = pd.read_excel(
                    uploaded_file, engine='openpyxl' if file_extension == '.xlsx' else 'xlrd')
            elif file_extension == '.parquet':
                df = pd.read_parquet(uploaded_file)
            elif file_extension == '.feather':
                df = pd.read_feather(uploaded_file)
            else:
                # Default to CSV for other extensions
                df = pd.read_csv(uploaded_file)
        except Exception as e:
            return Response(
                {'error': f'Error reading file: {str(e)}'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if dataframe is empty
        if df.empty:
            return Response(
                {'error': 'The uploaded file is empty.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get AI analysis using Gemini 2.5 Flash
        gemini_analysis = analyze_with_gemini(df)

        # Get EDA metrics (top 3 statistics, categorical features, top 3 correlations)
        eda_data = eda_metrics(df)

        # Get chart visualizations (max 3 charts with AI recommendations)
        chart_data = charts_visualization(df)

        # Calculate basic metrics
        metrics = {
            'total_rows': int(len(df)),
            'total_columns': int(len(df.columns)),
            'column_names': df.columns.tolist(),
            'column_types': df.dtypes.astype(str).to_dict(),
            'missing_values': {k: int(v) for k, v in df.isnull().sum().to_dict().items()},
            'total_missing': int(df.isnull().sum().sum()),
            'memory_usage_mb': float(round(df.memory_usage(deep=True).sum() / 1024**2, 2)),
            'numeric_columns': df.select_dtypes(include=['number']).columns.tolist(),
            'categorical_columns': df.select_dtypes(include=['object']).columns.tolist(),
        }

        # Generate session ID and cache DataFrame for AI Assistant
        session_id = str(uuid.uuid4())
        cache_key = f'dataframe_{session_id}'
        analysis_cache_key = f'analysis_context_{session_id}'

        # Cache DataFrame as JSON (30 minute expiry)
        df_json = df.to_json(orient='split')
        cache.set(cache_key, df_json, timeout=1800)  # 30 minutes

        # Cache analysis context for consistency
        analysis_context = {
            'target_variable': gemini_analysis.get('target_variable', {}),
            'dataset_description': gemini_analysis.get('dataset_description', ''),
            'key_insights': gemini_analysis.get('key_insights', [])[:3]
        }
        cache.set(analysis_cache_key, json.dumps(
            analysis_context), timeout=1800)

        # Combine everything into final response
        response_data = {
            'status': 'success',
            'timestamp': datetime.now().isoformat(),
            'session_id': session_id,  # Include session_id for AI Assistant
            'filename': uploaded_file.name,
            'file_type': file_extension,
            'dataset_description': gemini_analysis.get('dataset_description', ''),
            'target_variable': gemini_analysis.get('target_variable', {}),
            'column_descriptions': gemini_analysis.get('column_descriptions', {}),
            'key_insights': gemini_analysis.get('key_insights', []),
            'data_quality': gemini_analysis.get('data_quality', {}),
            'recommendations': gemini_analysis.get('recommendations', []),
            'recommended_models': gemini_analysis.get('recommended_models', []),
            'metrics': metrics,
            'eda': eda_data,
            'visualizations': chart_data,
        }

        # Save analysis to database
        try:
            Analyzed_Dataset.objects.create(
                user=request.user,
                filename=uploaded_file.name,
                dataset_description=gemini_analysis.get(
                    'dataset_description', ''),
                target_variable=gemini_analysis.get('target_variable'),
                column_descriptions=gemini_analysis.get(
                    'column_descriptions', {}),
                key_insights=gemini_analysis.get('key_insights', []),
                recommended_models=gemini_analysis.get(
                    'recommended_models', []),
                metrics=metrics,
                eda_results=eda_data,
                visualizations=chart_data,
            )
            print(f"✅ Analysis saved to database for user: {
                  request.user.username}")
        except Exception as db_error:
            print(f"⚠️ Database save failed: {str(db_error)}")
            # Continue - don't fail the request if database save fails

        print(f"Check Point the response data is:\n{response_data}")
        return Response(response_data, status=status.HTTP_200_OK)

    except Exception as e:
        return Response(
            {'error': f'An error occurred: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# Get list of all your past dataset analyses
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def analysis_history(request):
    """
    Get all analyzed datasets for the current user
    GET /api/analysis/history/

    Returns:
    {
        "count": 5,
        "analyses": [
            {
                "id": "uuid",
                "filename": "USA_Housing.csv",
                "created_at": "2026-01-26T05:22:00Z",
                "total_rows": 5000,
                "total_columns": 7,
                "has_target": true,
                "target_column": "Price"
            },
            ...
        ]
    }
    """
    try:
        # Fetch all analyses for current user, ordered by most recent
        analyses = Analyzed_Dataset.objects.filter(
            user=request.user
        ).order_by('-created_at')

        # Build response data
        analyses_data = []
        for analysis in analyses:
            analyses_data.append({
                'id': str(analysis.id),
                'filename': analysis.filename,
                'created_at': analysis.created_at.isoformat(),
                'total_rows': analysis.metrics.get('total_rows', 0),
                'total_columns': analysis.metrics.get('total_columns', 0),
                'has_target': analysis.target_variable.get('identified', False) if analysis.target_variable else False,
                'target_column': analysis.target_variable.get('column_name') if analysis.target_variable else None,
            })

        return Response({
            'count': len(analyses_data),
            'analyses': analyses_data
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response(
            {'error': f'Failed to fetch analysis history: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# Retrieve full analysis details for a previously uploaded dataset
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def analysis_detail(request, analysis_id):
    """
    Get full analysis details for a specific analysis
    GET /api/analysis/detail/<analysis_id>/

    Returns the complete analysis data (same structure as dataset_analysis endpoint)
    """
    try:
        # Fetch analysis, ensure it belongs to the current user
        analysis = Analyzed_Dataset.objects.get(
            id=analysis_id,
            user=request.user
        )

        # Build response matching the original dataset_analysis response format
        response_data = {
            'status': 'success',
            'timestamp': analysis.created_at.isoformat(),
            # Use analysis ID as session (won't have DataFrame though)
            'session_id': str(analysis.id),
            'filename': analysis.filename,
            'file_type': 'csv',  # We don't store file type, default to csv
            'dataset_description': analysis.dataset_description,
            'target_variable': analysis.target_variable,
            'column_descriptions': analysis.column_descriptions,
            'key_insights': analysis.key_insights,
            'data_quality': {},  # Not stored separately
            'recommendations': [],  # Not stored separately
            'recommended_models': analysis.recommended_models,
            'metrics': analysis.metrics,
            'eda': analysis.eda_results,
            'visualizations': analysis.visualizations,
        }

        return Response(response_data, status=status.HTTP_200_OK)

    except Analyzed_Dataset.DoesNotExist:
        return Response(
            {'error': 'Analysis not found or you do not have permission to access it'},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': f'Failed to fetch analysis details: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# Get your account information and profile details
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    """
    Get current user's profile information
    GET /api/analysis/profile/

    Returns:
    {
        "user_id": 1,
        "username": "john_doe",
        "email": "john@example.com",
        "first_name": "John",
        "last_name": "Doe",
        "date_joined": "2025-01-01T00:00:00Z"
    }
    """
    try:
        user = request.user

        return Response({
            'user_id': user.id,
            'username': user.username,
            'email': user.email or '',
            'first_name': user.first_name or '',
            'last_name': user.last_name or '',
            'date_joined': user.date_joined.isoformat() if hasattr(user, 'date_joined') else None,
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response(
            {'error': f'Failed to fetch user profile: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# Show the homepage HTML template
def home_page(request):
    return render(request, template_name="analysis_app/index.html")
