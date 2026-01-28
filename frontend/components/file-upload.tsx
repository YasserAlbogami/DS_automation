"use client";

import type React from "react";

import { useCallback, useState } from "react";
import {
  Upload,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  isAnalyzing: boolean;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Allowed file formats - main tabular data formats only
const ALLOWED_EXTENSIONS = [
  // Text-based
  "csv",
  "tsv",
  // Excel
  "xlsx",
  "xls",
  "xlsm",
  "xlsb",
  // Binary/Columnar
  "parquet",
  "feather",
];

const ALLOWED_TYPES = [
  "text/csv",
  "text/tab-separated-values",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel.sheet.macroEnabled.12",
  "application/vnd.ms-excel.sheet.binary.macroEnabled.12",
  "application/x-parquet",
  "application/octet-stream",
];

export function FileUpload({ onFileUpload, isAnalyzing }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File): string | null => {
    const fileExtension = file.name.split(".").pop()?.toLowerCase();

    if (!fileExtension || !ALLOWED_EXTENSIONS.includes(fileExtension)) {
      return `Invalid file type. Please upload CSV, TSV, Excel, Parquet, or Feather files. Got: .${
        fileExtension || "unknown"
      }`;
    }

    if (file.size > MAX_FILE_SIZE) {
      return "The dataset exceeds the 10MB limit. Please upload a smaller file.";
    }

    return null;
  };

  const handleFile = (file: File) => {
    const validationError = validateFile(file);

    if (validationError) {
      setError(validationError);
      setSelectedFile(null);
      return;
    }

    setError(null);
    setSelectedFile(file);
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleAnalyze = () => {
    if (selectedFile) {
      onFileUpload(selectedFile);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  return (
    <div className="space-y-6">
      <motion.div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        whileHover={{ scale: 1.01 }}
        animate={isDragging ? { scale: 1.02 } : { scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={cn(
          "relative rounded-2xl border-2 border-dashed transition-all duration-300 overflow-hidden",
          isDragging
            ? "border-primary bg-gradient-to-br from-primary/10 to-chart-2/10 shadow-lg shadow-primary/20"
            : "border-border hover:border-primary/50 bg-card",
          "p-12 md:p-16"
        )}
      >
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-chart-2/5 opacity-0 transition-opacity duration-300",
            isDragging && "opacity-100"
          )}
        />

        <div className="relative flex flex-col items-center text-center space-y-6">
          <motion.div
            animate={isDragging ? { y: [0, -10, 0] } : { y: 0 }}
            transition={{
              repeat: isDragging ? Number.POSITIVE_INFINITY : 0,
              duration: 0.8,
            }}
            className={cn(
              "w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-300",
              isDragging
                ? "bg-gradient-to-br from-primary to-chart-2 shadow-lg shadow-primary/30"
                : "bg-gradient-to-br from-accent/20 to-chart-2/20"
            )}
          >
            <Upload
              className={cn(
                "w-10 h-10 transition-colors",
                isDragging ? "text-white" : "text-accent-foreground"
              )}
            />
          </motion.div>

          <div className="space-y-3">
            <h3 className="text-2xl font-bold text-card-foreground">
              Drop your dataset here
            </h3>
            <p className="text-base text-muted-foreground">
              or click to browse from your computer
            </p>
          </div>

          <input
            type="file"
            accept=".csv,.tsv,.xlsx,.xls,.xlsm,.xlsb,.parquet,.feather"
            onChange={handleFileInput}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={isAnalyzing}
          />

          <div className="flex flex-wrap items-center justify-center gap-4 mt-2">
            <motion.div
              whileHover={{ scale: 1.08, y: -2 }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-chart-1/20 to-chart-1/10 border-2 border-chart-1/30 shadow-md"
            >
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-chart-1" />
                <span className="text-sm font-bold text-chart-1">
                  CSV, Excel, Parquet & More
                </span>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.08, y: -2 }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-chart-3/20 to-chart-3/10 border-2 border-chart-3/30 shadow-md"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-chart-3" />
                <span className="text-sm font-bold text-chart-3">
                  Max Size: 10MB
                </span>
              </div>
            </motion.div>
          </div>

          <p className="text-xs text-muted-foreground mt-3 max-w-md mx-auto">
            Supported: CSV, TSV, Excel (XLSX, XLS, XLSM, XLSB), Parquet, Feather
          </p>
        </div>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedFile && !error && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="p-6 rounded-2xl bg-gradient-to-br from-card to-accent/5 border-2 border-accent/30 space-y-4 shadow-lg shadow-accent/10"
          >
            <div className="flex items-start gap-4">
              <motion.div
                initial={{ rotate: -10 }}
                animate={{ rotate: 0 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="w-14 h-14 rounded-xl bg-gradient-to-br from-chart-2 to-chart-2/70 flex items-center justify-center flex-shrink-0 shadow-md"
              >
                <FileSpreadsheet className="w-7 h-7 text-white" />
              </motion.div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-lg text-card-foreground truncate">
                      {selectedFile.name}
                    </h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 400 }}
                    className="flex items-center gap-2 px-3 py-1 rounded-full bg-chart-2/10 flex-shrink-0"
                  >
                    <CheckCircle2 className="w-4 h-4 text-chart-2" />
                    <span className="text-sm font-medium text-chart-2">
                      Ready
                    </span>
                  </motion.div>
                </div>
              </div>
            </div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="w-full bg-gradient-to-r from-primary via-primary to-chart-1 hover:from-primary/90 hover:via-primary/90 hover:to-chart-1/90 text-primary-foreground shadow-lg shadow-primary/30 py-6 text-lg font-semibold transition-all duration-300 hover:shadow-xl hover:shadow-primary/40"
                size="lg"
              >
                {isAnalyzing ? (
                  <>
                    <span className="inline-block w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                    Analyzing Dataset...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Analyze Dataset
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
