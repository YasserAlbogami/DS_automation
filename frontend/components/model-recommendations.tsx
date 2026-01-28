"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LLMChat } from "@/components/llm-chat";
import { Brain, TrendingUp, Zap, Target, BarChart3 } from "lucide-react";

// Icon mapping for different model types
const getModelIcon = (index: number) => {
  const icons = [Brain, TrendingUp, Zap, Target, BarChart3];
  return icons[index % icons.length];
};

// Color mapping for different models
const getModelColor = (index: number) => {
  const colors = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"];
  return colors[index % colors.length];
};

interface ModelRecommendationsProps {
  sessionId: string | null;
  datasetName?: string;
  recommendedModels?: Array<{
    name: string;
    type: string;
    accuracy: string;
    reason: string;
    target_variable?: string;
    objective?: string;
  }>;
}

export function ModelRecommendations({
  sessionId,
  datasetName,
  recommendedModels = [],
}: ModelRecommendationsProps) {
  // Use backend data if available, otherwise show message
  const hasModels = recommendedModels && recommendedModels.length > 0;

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-card-foreground">
            Recommended ML Models
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {hasModels
              ? "AI-powered model suggestions based on your data structure and characteristics"
              : "Upload a dataset to get ML model recommendations"}
          </p>
        </div>

        {hasModels ? (
          <div
            className={`grid gap-4 ${
              recommendedModels.length === 1
                ? "grid-cols-1 md:max-w-md md:mx-auto"
                : recommendedModels.length === 2
                ? "grid-cols-1 md:grid-cols-2"
                : "grid-cols-1 md:grid-cols-3"
            }`}
          >
            {recommendedModels.map((model, idx) => {
              const Icon = getModelIcon(idx);
              const color = getModelColor(idx);

              return (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-border hover:border-primary/50 transition-all hover:shadow-lg bg-card"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={`w-10 h-10 rounded-lg bg-${color}/10 flex items-center justify-center`}
                    >
                      <Icon
                        className={`w-5 h-5`}
                        style={{ color: `hsl(var(--${color}))` }}
                      />
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {model.accuracy}
                    </Badge>
                  </div>

                  <h4 className="font-semibold text-card-foreground mb-2">
                    {model.name}
                  </h4>

                  <Badge variant="outline" className="text-xs mb-3">
                    {model.type}
                  </Badge>

                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {model.reason}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Brain className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-base font-medium mb-2">
              No ML Model Recommendations Available
            </p>
            <p className="text-sm max-w-md mx-auto">
              This dataset appears to be designed for exploratory analysis
              rather than predictive modeling. The data structure may not
              contain a clear target variable suitable for machine learning
              predictions.
            </p>
          </div>
        )}
      </Card>

      {/* LLM Chat Section */}
      <LLMChat sessionId={sessionId} datasetName={datasetName} />
    </div>
  );
}
