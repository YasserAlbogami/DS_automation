"use client";

import { useState, useEffect } from "react";
import { ProtectedRoute } from "@/components/protected-route";
import { FileUpload } from "@/components/file-upload";
import { AnalysisDashboard } from "@/components/analysis-dashboard";
import { Sidebar } from "@/components/sidebar";
import { HistoryPage } from "@/components/history-page";
import { SettingsPage } from "@/components/settings-page";
import { AboutPage } from "@/components/about-page";
import { ProfilePage } from "@/components/profile-page";
import {
  Database,
  LineChart,
  Sparkles,
  Zap,
  BarChart3,
  Brain,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ChatAssistant } from "@/components/chat-assistant";
import { uploadDataset } from "@/services/analysisService";
import { toast } from "@/hooks/use-toast";

interface AnalysisHistory {
  id: string;
  fileName: string;
  uploadDate: Date;
  rows: number;
  columns: number;
}

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.5 },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Home() {
  const [currentPage, setCurrentPage] = useState<
    "dashboard" | "history" | "about" | "settings" | "profile"
  >("dashboard");
  const [theme, setTheme] = useState<"light" | "dark" | "system">("light");
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisHistory[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Store the analysis response from backend
  const [analysisData, setAnalysisData] = useState<any>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const savedTheme = localStorage.getItem("ds-theme") as
      | "light"
      | "dark"
      | "system"
      | null;
    if (savedTheme) {
      setTheme(savedTheme);
    }

    try {
      const savedHistory = localStorage.getItem("ds-history");
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory);
        setAnalysisHistory(
          parsed.map((item: any) => ({
            ...item,
            uploadDate: new Date(item.uploadDate),
          }))
        );
      }
    } catch (error) {
      console.error("Failed to load history from localStorage:", error);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const root = document.documentElement;

    if (theme === "dark") {
      root.classList.add("dark");
    } else if (theme === "light") {
      root.classList.remove("dark");
    } else {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark");
      if (mediaQuery.matches) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }

    try {
      localStorage.setItem("ds-theme", theme);
    } catch (error) {
      console.error("Failed to save theme to localStorage:", error);
    }
  }, [theme]);

  const handleFileUpload = async (file: File) => {
    setUploadedFile(file);
    setIsAnalyzing(true);
    setAnalysisData(null); // Reset previous analysis

    try {
      // Call the real backend API
      const result = await uploadDataset(file);

      if (result.success && result.data) {
        // Store the analysis response
        setAnalysisData(result.data);
        setShowResults(true);

        // Extract metrics from response for history
        const metrics = result.data.metrics || {};
        const newHistoryItem: AnalysisHistory = {
          id: Date.now().toString(),
          fileName: file.name,
          uploadDate: new Date(),
          rows: metrics.total_rows || 0,
          columns: metrics.total_columns || 0,
        };

        const updatedHistory = [newHistoryItem, ...analysisHistory];
        setAnalysisHistory(updatedHistory);

        if (typeof window !== "undefined") {
          try {
            localStorage.setItem("ds-history", JSON.stringify(updatedHistory));
          } catch (error) {
            console.error("Failed to save history to localStorage:", error);
          }
        }

        // Show success toast
        toast({
          title: "Analysis Complete",
          description: `Successfully analyzed ${file.name}`,
        });
      } else {
        // Handle error but still show results if we have fallback data
        if (result.data) {
          setAnalysisData(result.data);
          setShowResults(true);

          toast({
            title: "Using Fallback Data",
            description:
              result.error || "Backend unavailable, showing demo data",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Analysis Failed",
            description: result.error || "Failed to analyze the dataset",
            variant: "destructive",
          });
        }
      }
    } catch (error: any) {
      console.error("File upload error:", error);
      toast({
        title: "Upload Error",
        description: error.message || "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setUploadedFile(null);
    setShowResults(false);
    setIsAnalyzing(false);
  };

  const handleSelectAnalysis = (analysisDataFromHistory: any) => {
    // Set the analysis data from history
    setAnalysisData(analysisDataFromHistory);
    setShowResults(true);
    setCurrentPage("dashboard");

    // Create a dummy file object for UI display
    if (analysisDataFromHistory?.filename) {
      setUploadedFile(new File([], analysisDataFromHistory.filename));
    }
  };

  const handleDeleteAnalysis = (id: string) => {
    const updatedHistory = analysisHistory.filter((item) => item.id !== id);
    setAnalysisHistory(updatedHistory);

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("ds-history", JSON.stringify(updatedHistory));
      } catch (error) {
        console.error("Failed to update history in localStorage:", error);
      }
    }
  };

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-background">
        <Sidebar
          currentPage={currentPage}
          onNavigate={(page) => {
            setCurrentPage(page);
            setIsSidebarOpen(false);
          }}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <div className="flex-1 flex flex-col overflow-hidden relative">
          <div
            className="absolute inset-0 pointer-events-none z-0"
            style={{
              backgroundImage:
                "url(/images/5a2e9af7-b07b-4b17-8515-bea6be816e5a.png)",
              backgroundRepeat: "repeat",
              backgroundPosition: "center center",
              backgroundSize: "400px",
              opacity: "0.048",
            }}
          />

          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="border-b border-border bg-card/80 backdrop-blur-sm relative z-10"
          >
            <div className="flex items-center gap-4 px-4 lg:px-6 h-16">
              <motion.button
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 rounded-lg hover:bg-accent text-foreground lg:hidden"
                aria-label="Open menu"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </motion.button>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-foreground">
                  {currentPage === "dashboard" && "Dashboard"}
                  {currentPage === "history" && "Analysis History"}
                  {currentPage === "settings" && "Settings"}
                </h2>
              </div>
            </div>
          </motion.header>

          <main className="flex-1 overflow-y-auto relative z-10">
            {currentPage === "dashboard" && (
              <>
                {!showResults ? (
                  <>
                    <motion.div
                      initial="hidden"
                      animate="visible"
                      variants={fadeIn}
                      className="relative bg-gradient-to-br from-chart-3/10 via-background to-chart-2/10 border-b border-border"
                    >
                      <div className="container mx-auto px-6 py-16 md:py-24">
                        <motion.div
                          variants={staggerContainer}
                          initial="hidden"
                          animate="visible"
                          className="max-w-5xl mx-auto text-center space-y-8"
                        >
                          <motion.div
                            variants={fadeInUp}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium"
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>AI-Powered Data Analysis</span>
                          </motion.div>

                          <motion.h1
                            variants={fadeInUp}
                            className="text-5xl md:text-6xl lg:text-7xl font-bold text-balance leading-tight"
                          >
                            Automate Your{" "}
                            <span className="bg-gradient-to-r from-primary via-chart-2 to-chart-3 bg-clip-text text-transparent">
                              Data Science
                            </span>{" "}
                            Workflow
                          </motion.h1>

                          <motion.p
                            variants={fadeInUp}
                            className="text-lg md:text-xl lg:text-2xl text-muted-foreground max-w-3xl mx-auto text-balance leading-relaxed"
                          >
                            Upload your dataset and get instant insights,
                            exploratory data analysis, and ML model
                            recommendations powered by AI.
                          </motion.p>

                          <motion.div
                            variants={fadeInUp}
                            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
                          >
                            <motion.div
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              <Button
                                size="lg"
                                className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground shadow-lg shadow-primary/25 px-8 py-6 text-lg font-semibold transition-all duration-300 hover:shadow-xl hover:shadow-primary/30"
                                onClick={() => {
                                  document
                                    .getElementById("upload-section")
                                    ?.scrollIntoView({ behavior: "smooth" });
                                }}
                              >
                                <Zap className="w-5 h-5 mr-2" />
                                Get Started
                              </Button>
                            </motion.div>
                            <motion.div
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              <Button
                                size="lg"
                                variant="outline"
                                className="border-2 px-8 py-6 text-lg font-semibold hover:bg-accent/50 bg-transparent transition-all duration-300"
                              >
                                <BarChart3 className="w-5 h-5 mr-2" />
                                View Demo
                              </Button>
                            </motion.div>
                          </motion.div>
                        </motion.div>
                      </div>
                    </motion.div>

                    <div className="container mx-auto px-6 py-16 md:py-20">
                      <div className="max-w-6xl mx-auto">
                        <motion.div
                          initial="hidden"
                          whileInView="visible"
                          viewport={{ once: true, margin: "-100px" }}
                          variants={fadeInUp}
                          className="text-center mb-12"
                        >
                          <h2 className="text-3xl md:text-4xl font-bold mb-4">
                            Powerful Features for Data Scientists
                          </h2>
                          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                            Everything you need to analyze, visualize, and
                            understand your data in one place
                          </p>
                        </motion.div>

                        <motion.div
                          initial="hidden"
                          whileInView="visible"
                          viewport={{ once: true, margin: "-50px" }}
                          variants={staggerContainer}
                          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16"
                        >
                          <motion.div
                            variants={fadeInUp}
                            whileHover={{ y: -8, scale: 1.02 }}
                            transition={{ type: "spring", stiffness: 300 }}
                            className="group p-8 rounded-2xl bg-gradient-to-br from-card via-card to-chart-1/5 border border-border hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 cursor-pointer"
                          >
                            <motion.div
                              whileHover={{ scale: 1.15, rotate: 5 }}
                              transition={{ type: "spring", stiffness: 400 }}
                              className="w-14 h-14 rounded-xl bg-gradient-to-br from-chart-1 to-chart-1/70 flex items-center justify-center mb-6"
                            >
                              <Database className="w-7 h-7 text-white" />
                            </motion.div>
                            <h3 className="text-xl font-bold mb-3 text-card-foreground">
                              Instant EDA
                            </h3>
                            <p className="text-muted-foreground leading-relaxed">
                              Get comprehensive exploratory data analysis with
                              statistical summaries and data quality reports in
                              seconds
                            </p>
                          </motion.div>

                          <motion.div
                            variants={fadeInUp}
                            whileHover={{ y: -8, scale: 1.02 }}
                            transition={{ type: "spring", stiffness: 300 }}
                            className="group p-8 rounded-2xl bg-gradient-to-br from-card via-card to-chart-2/5 border border-border hover:border-chart-2/50 hover:shadow-xl hover:shadow-chart-2/10 transition-all duration-300 cursor-pointer"
                          >
                            <motion.div
                              whileHover={{ scale: 1.15, rotate: -5 }}
                              transition={{ type: "spring", stiffness: 400 }}
                              className="w-14 h-14 rounded-xl bg-gradient-to-br from-chart-2 to-chart-2/70 flex items-center justify-center mb-6"
                            >
                              <LineChart className="w-7 h-7 text-white" />
                            </motion.div>
                            <h3 className="text-xl font-bold mb-3 text-card-foreground">
                              Smart Visualizations
                            </h3>
                            <p className="text-muted-foreground leading-relaxed">
                              Auto-generated interactive charts, correlation
                              heatmaps, and distribution plots tailored to your
                              data
                            </p>
                          </motion.div>

                          <motion.div
                            variants={fadeInUp}
                            whileHover={{ y: -8, scale: 1.02 }}
                            transition={{ type: "spring", stiffness: 300 }}
                            className="group p-8 rounded-2xl bg-gradient-to-br from-card via-card to-chart-3/5 border border-border hover:border-chart-3/50 hover:shadow-xl hover:shadow-chart-3/10 transition-all duration-300 cursor-pointer"
                          >
                            <motion.div
                              whileHover={{ scale: 1.15, rotate: 5 }}
                              transition={{ type: "spring", stiffness: 400 }}
                              className="w-14 h-14 rounded-xl bg-gradient-to-br from-chart-3 to-chart-3/70 flex items-center justify-center mb-6"
                            >
                              <Brain className="w-7 h-7 text-white" />
                            </motion.div>
                            <h3 className="text-xl font-bold mb-3 text-card-foreground">
                              AI Recommendations
                            </h3>
                            <p className="text-muted-foreground leading-relaxed">
                              Machine learning model suggestions and
                              hyperparameters tailored specifically to your
                              dataset
                            </p>
                          </motion.div>
                        </motion.div>

                        <motion.div
                          id="upload-section"
                          className="scroll-mt-20"
                          initial="hidden"
                          whileInView="visible"
                          viewport={{ once: true, margin: "-50px" }}
                          variants={scaleIn}
                        >
                          <FileUpload
                            onFileUpload={handleFileUpload}
                            isAnalyzing={isAnalyzing}
                          />
                        </motion.div>
                      </div>
                    </div>
                  </>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="container mx-auto px-6 py-8"
                  >
                    <AnalysisDashboard
                      fileName={uploadedFile?.name || ""}
                      uploadedFile={uploadedFile}
                      analysisData={analysisData}
                      onReset={handleReset}
                    />
                  </motion.div>
                )}
              </>
            )}

            {currentPage === "history" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="container mx-auto px-6 py-8"
              >
                <HistoryPage onSelectAnalysis={handleSelectAnalysis} />
              </motion.div>
            )}

            {currentPage === "profile" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="container mx-auto px-6 py-8"
              >
                <ProfilePage />
              </motion.div>
            )}

            {currentPage === "about" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <AboutPage />
              </motion.div>
            )}

            {currentPage === "settings" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="container mx-auto px-6 py-8"
              >
                <SettingsPage theme={theme} onThemeChange={setTheme} />
              </motion.div>
            )}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
