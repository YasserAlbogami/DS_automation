"use client";

import { Sparkles, Lightbulb, CheckCircle2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

interface DatasetDescriptionProps {
  description?: string;
  isLoading?: boolean;
  keyInsights?: string[];
  dataQuality?: {
    completeness?: string;
    potential_issues?: string[];
  };
  recommendations?: string[];
  targetVariable?: {
    identified?: boolean;
    column_name?: string | null;
    reason?: string;
    suitable_for_prediction?: boolean;
  };
}

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

export function DatasetDescription({
  description,
  isLoading,
  keyInsights = [],
  dataQuality = {},
  recommendations = [],
  targetVariable = {},
}: DatasetDescriptionProps) {
  if (isLoading) {
    return (
      <Card className="border-border bg-gradient-to-br from-card via-card to-accent/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="w-5 h-5 text-accent" />
            AI Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-4">
            <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!description && keyInsights.length === 0) {
    return null; // Don't render if no data available
  }

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeIn}>
      <Card className="border-l-4 border-l-accent bg-gradient-to-br from-card via-card to-accent/5 shadow-md hover:shadow-lg transition-shadow duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <motion.div
              animate={{
                rotate: [0, 10, -10, 10, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatDelay: 3,
              }}
            >
              <Sparkles className="w-5 h-5 text-accent" />
            </motion.div>
            AI-Powered Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Dataset Description */}
          {description && (
            <div className="flex gap-4">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="flex-shrink-0 w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center"
              >
                <Sparkles className="w-5 h-5 text-accent" />
              </motion.div>

              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h4 className="font-semibold text-card-foreground">
                    Dataset Description
                  </h4>
                  {/* Target Variable Badge */}
                  {targetVariable && targetVariable.identified && (
                    <Badge
                      variant="default"
                      className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20 hover:bg-green-500/20"
                    >
                      🎯 Target: {targetVariable.column_name}
                    </Badge>
                  )}
                  {targetVariable &&
                    !targetVariable.identified &&
                    targetVariable.suitable_for_prediction === false && (
                      <Badge
                        variant="default"
                        className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20"
                      >
                        📊 Exploratory Analysis
                      </Badge>
                    )}
                </div>
                <p className="text-[15px] leading-relaxed text-muted-foreground">
                  {description}
                </p>
                {/* Target Variable Reason */}
                {targetVariable && targetVariable.reason && (
                  <p className="text-sm text-muted-foreground/80 mt-2 italic">
                    {targetVariable.reason}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Key Insights */}
          {keyInsights.length > 0 && (
            <div className="flex gap-4">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="flex-shrink-0 w-10 h-10 rounded-full bg-chart-2/10 flex items-center justify-center"
              >
                <Lightbulb className="w-5 h-5 text-chart-2" />
              </motion.div>

              <div className="flex-1">
                <h4 className="font-semibold mb-3 text-card-foreground">
                  Key Insights
                </h4>
                <ul className="space-y-2">
                  {keyInsights.map((insight, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
                    >
                      <CheckCircle2 className="w-4 h-4 text-chart-2 flex-shrink-0 mt-0.5" />
                      <span>{insight}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Data Quality */}
          {dataQuality.completeness && (
            <div className="flex gap-4">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="flex-shrink-0 w-10 h-10 rounded-full bg-chart-3/10 flex items-center justify-center"
              >
                <AlertCircle className="w-5 h-5 text-chart-3" />
              </motion.div>

              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-card-foreground">
                  Data Quality
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  {dataQuality.completeness}
                </p>
                {dataQuality.potential_issues &&
                  dataQuality.potential_issues.length > 0 && (
                    <ul className="space-y-1 mt-2">
                      {dataQuality.potential_issues.map((issue, index) => (
                        <li
                          key={index}
                          className="text-sm text-muted-foreground flex items-start gap-2"
                        >
                          <span className="text-chart-3">•</span>
                          <span>{issue}</span>
                        </li>
                      ))}
                    </ul>
                  )}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <div className="flex gap-4">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="flex-shrink-0 w-10 h-10 rounded-full bg-chart-1/10 flex items-center justify-center"
              >
                <Sparkles className="w-5 h-5 text-chart-1" />
              </motion.div>

              <div className="flex-1">
                <h4 className="font-semibold mb-3 text-card-foreground">
                  Recommendations
                </h4>
                <ul className="space-y-2">
                  {recommendations.map((rec, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
                    >
                      <CheckCircle2 className="w-4 h-4 text-chart-1 flex-shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* AI Badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/10 border border-accent/20"
          >
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span className="text-xs font-medium text-accent">
              Generated by AI
            </span>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
