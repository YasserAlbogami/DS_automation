"use client";

import { useState, useEffect } from "react";
import {
  FileSpreadsheet,
  Clock,
  ChevronRight,
  Trash2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { motion } from "framer-motion";
import {
  getAnalysisHistory,
  getAnalysisDetail,
  type AnalysisHistoryItem,
} from "@/services/analysisService";

interface HistoryPageProps {
  onSelectAnalysis: (analysisData: any) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

export function HistoryPage({ onSelectAnalysis }: HistoryPageProps) {
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadingDetailId, setLoadingDetailId] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setIsLoading(true);
    setError(null);

    const result = await getAnalysisHistory();

    if (result.success && result.data) {
      setHistory(result.data.analyses);
    } else {
      setError(result.error || "Failed to load analysis history");
    }

    setIsLoading(false);
  };

  const handleViewAnalysis = async (analysisId: string) => {
    setLoadingDetailId(analysisId);

    const result = await getAnalysisDetail(analysisId);

    if (result.success && result.data) {
      onSelectAnalysis(result.data);
    } else {
      setError(result.error || "Failed to load analysis details");
    }

    setLoadingDetailId(null);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">
          Loading your analysis history...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20 px-6">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={fetchHistory} variant="outline" className="mt-4">
          Try Again
        </Button>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center justify-center h-full py-20"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center mb-6"
        >
          <Clock className="w-10 h-10 text-muted-foreground" />
        </motion.div>
        <motion.h3
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-2xl font-semibold mb-2"
        >
          No Analysis History
        </motion.h3>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-muted-foreground text-center max-w-md"
        >
          Your past dataset analyses will appear here. Upload and analyze a
          dataset to get started.
        </motion.p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-3xl font-bold mb-2">Analysis History</h2>
        <p className="text-muted-foreground">
          View and revisit your previous dataset analyses
        </p>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-3"
      >
        {history.map((item) => (
          <motion.div
            key={item.id}
            variants={itemVariants}
            whileHover={{ scale: 1.01, y: -2 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="group p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-all duration-200 hover:shadow-lg hover:shadow-primary/5"
          >
            <div className="flex items-center gap-4">
              <motion.div
                whileHover={{ rotate: 5, scale: 1.1 }}
                transition={{ type: "spring", stiffness: 400 }}
                className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center flex-shrink-0"
              >
                <FileSpreadsheet className="w-6 h-6 text-chart-2" />
              </motion.div>

              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-card-foreground truncate mb-1">
                  {item.filename}
                </h4>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(item.created_at)}
                  </span>
                  <span>•</span>
                  <span>
                    {item.total_rows.toLocaleString()} rows,{" "}
                    {item.total_columns} columns
                  </span>
                  {item.has_target && item.target_column && (
                    <>
                      <span>•</span>
                      <span className="text-chart-2">
                        Target: {item.target_column}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleViewAnalysis(item.id)}
                    disabled={loadingDetailId === item.id}
                    className="group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-200"
                  >
                    {loadingDetailId === item.id ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      <>
                        View Analysis
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </>
                    )}
                  </Button>
                </motion.div>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
