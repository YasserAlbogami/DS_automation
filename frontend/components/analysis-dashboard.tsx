"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { DatasetOverview } from "@/components/dataset-overview";
import { DatasetDescription } from "@/components/dataset-description";
import { EDAResults } from "@/components/eda-results";
import { ColumnInformation } from "@/components/column-information";
import { ChartVisualizations } from "@/components/chart-visualizations";
import { ModelRecommendations } from "@/components/model-recommendations";
import { ArrowLeft, Download, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { pdf } from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import { ReportDocument } from "@/components/report-template";
import { plotlyToImage } from "@/utils/chart-to-image";
import { toast } from "@/hooks/use-toast";

interface AnalysisDashboardProps {
  fileName: string;
  uploadedFile: File | null;
  analysisData: any; // Backend response data
  onReset: () => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
};

const sectionVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

export function AnalysisDashboard({
  fileName,
  uploadedFile,
  analysisData,
  onReset,
}: AnalysisDashboardProps) {
  const [isLoadingDescription, setIsLoadingDescription] = useState(true);
  const [datasetDescription, setDatasetDescription] = useState<string>("");
  const [isExporting, setIsExporting] = useState(false);
  const dashboardRef = useRef<HTMLDivElement>(null);

  // Scroll to top when dashboard loads
  useEffect(() => {
    if (dashboardRef.current) {
      dashboardRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      // Also scroll window to top
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []); // Run once on mount

  useEffect(() => {
    // Extract description from real backend response
    if (analysisData && analysisData.dataset_description) {
      setDatasetDescription(analysisData.dataset_description);
      setIsLoadingDescription(false);
    } else {
      // Fallback if no data
      setDatasetDescription("No description available");
      setIsLoadingDescription(false);
    }
  }, [analysisData]);

  // Prepare column information from metrics
  const columnInfo = analysisData?.metrics
    ? analysisData.metrics.column_names?.map((name: string, idx: number) => ({
        name,
        description:
          analysisData.column_descriptions?.[name] ||
          "No description available",
        dataType: analysisData.metrics.column_types?.[name] || "unknown",
        missingValues: analysisData.metrics.missing_values?.[name] || 0,
      }))
    : [];

  // Export PDF Report Handler
  const handleExportReport = async () => {
    setIsExporting(true);

    try {
      toast({
        title: "Generating Report",
        description: "Capturing charts and preparing PDF...",
      });

      // Capture chart images
      const chartImages: Array<{
        title: string;
        description: string;
        imageData: string;
      }> = [];

      // Find all Plotly chart divs
      const plotlyDivs = document.querySelectorAll(".js-plotly-plot");
      const maxCharts = Math.min(plotlyDivs.length, 3);

      for (let i = 0; i < maxCharts; i++) {
        try {
          const plotDiv = plotlyDivs[i] as HTMLElement;

          // Get chart info from analysisData
          const chart = analysisData?.visualizations?.charts?.[i];
          const title = chart?.title || `Chart ${i + 1}`;
          const description = chart?.description || "";

          // Convert to image
          const imageData = await plotlyToImage(plotDiv, 700, 350);

          if (imageData) {
            chartImages.push({ title, description, imageData });
          }
        } catch (err) {
          console.error(`Error capturing chart ${i}:`, err);
        }
      }

      // Prepare report data
      const reportData = {
        fileName,
        timestamp: analysisData?.timestamp || new Date().toISOString(),
        analysisData,
        chartImages,
      };

      // Generate PDF
      const blob = await pdf(<ReportDocument data={reportData} />).toBlob();

      // Download PDF
      const sanitizedFileName = fileName
        .replace(/[^a-z0-9]/gi, "_")
        .toLowerCase();
      saveAs(blob, `${sanitizedFileName}_analysis_report.pdf`);

      toast({
        title: "Report Exported",
        description: `Successfully exported ${fileName} analysis report`,
      });
    } catch (error) {
      console.error("Error exporting report:", error);
      toast({
        title: "Export Failed",
        description: "Failed to generate PDF report. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <motion.div
      ref={dashboardRef}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.div
        variants={sectionVariants}
        className="flex items-center justify-between flex-wrap gap-4"
      >
        <div className="flex items-center gap-4">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              variant="outline"
              size="sm"
              onClick={onReset}
              className="gap-2 bg-transparent"
            >
              <ArrowLeft className="w-4 h-4" />
              New Analysis
            </Button>
          </motion.div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              Analysis Results
            </h2>
            <p className="text-sm text-muted-foreground">{fileName}</p>
          </div>
        </div>
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 bg-transparent"
            onClick={handleExportReport}
            disabled={isExporting}
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Export Report
              </>
            )}
          </Button>
        </motion.div>
      </motion.div>

      <motion.div variants={sectionVariants}>
        <DatasetOverview analysisData={analysisData} />
      </motion.div>

      {/* Dataset Description Section */}
      <motion.div variants={sectionVariants}>
        <DatasetDescription
          description={datasetDescription}
          isLoading={isLoadingDescription}
          keyInsights={analysisData?.key_insights || []}
          dataQuality={analysisData?.data_quality || {}}
          recommendations={analysisData?.recommendations || []}
          targetVariable={analysisData?.target_variable}
        />
      </motion.div>

      <motion.div variants={sectionVariants}>
        <EDAResults edaData={analysisData?.eda} />
      </motion.div>

      <motion.div variants={sectionVariants}>
        <ColumnInformation columns={columnInfo} />
      </motion.div>

      <motion.div variants={sectionVariants}>
        <ChartVisualizations visualizations={analysisData?.visualizations} />
      </motion.div>

      <motion.div variants={sectionVariants}>
        <ModelRecommendations
          sessionId={analysisData?.session_id || null}
          datasetName={fileName}
          recommendedModels={analysisData?.recommended_models || []}
        />
      </motion.div>
    </motion.div>
  );
}
