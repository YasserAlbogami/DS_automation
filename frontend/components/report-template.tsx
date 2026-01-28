import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";

// Define styles for the PDF
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: "Helvetica",
    backgroundColor: "#ffffff",
  },
  header: {
    marginBottom: 20,
    borderBottom: "2 solid #3B82F6",
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 3,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 10,
    borderBottom: "1 solid #e2e8f0",
    paddingBottom: 5,
  },
  text: {
    fontSize: 11,
    color: "#334155",
    marginBottom: 5,
    lineHeight: 1.5,
  },
  boldText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#1e293b",
  },
  row: {
    flexDirection: "row",
    marginBottom: 8,
  },
  metricsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  metricBox: {
    width: "23%",
    padding: 10,
    backgroundColor: "#f1f5f9",
    borderRadius: 4,
  },
  metricLabel: {
    fontSize: 9,
    color: "#64748b",
    marginBottom: 3,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#3B82F6",
  },
  bulletPoint: {
    fontSize: 10,
    color: "#334155",
    marginBottom: 4,
    marginLeft: 15,
    lineHeight: 1.4,
  },
  table: {
    marginTop: 10,
    marginBottom: 10,
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1 solid #e2e8f0",
    paddingVertical: 6,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
    paddingVertical: 8,
    borderBottom: "2 solid #cbd5e1",
  },
  tableCell: {
    fontSize: 9,
    color: "#334155",
    padding: 4,
  },
  tableCellHeader: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#1e293b",
    padding: 4,
  },
  chartImage: {
    marginTop: 10,
    marginBottom: 10,
    maxHeight: 200,
    objectFit: "contain",
  },
  chartTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1e293b",
    marginTop: 10,
    marginBottom: 5,
  },
  chartDescription: {
    fontSize: 9,
    color: "#64748b",
    marginBottom: 5,
  },
  badge: {
    backgroundColor: "#e0f2fe",
    color: "#0369a1",
    padding: "3 8",
    borderRadius: 3,
    fontSize: 8,
    fontWeight: "bold",
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: "center",
    fontSize: 8,
    color: "#94a3b8",
    borderTop: "1 solid #e2e8f0",
    paddingTop: 10,
  },
});

interface ReportData {
  fileName: string;
  timestamp: string;
  analysisData: any;
  chartImages: Array<{
    title: string;
    description: string;
    imageData: string;
  }>;
}

export const ReportDocument: React.FC<{ data: ReportData }> = ({ data }) => {
  const { fileName, timestamp, analysisData, chartImages } = data;
  const metrics = analysisData?.metrics || {};
  const targetVar = analysisData?.target_variable || {};

  return (
    <Document>
      {/* PAGE 1: Cover & Dataset Overview */}
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>Data Analysis Report</Text>
          <Text style={styles.subtitle}>{fileName}</Text>
          <Text style={styles.subtitle}>
            Generated: {new Date(timestamp).toLocaleString()}
          </Text>
        </View>

        {/* Dataset Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dataset Overview</Text>

          <View style={styles.metricsContainer}>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Total Rows</Text>
              <Text style={styles.metricValue}>
                {metrics.total_rows?.toLocaleString() || "N/A"}
              </Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Total Columns</Text>
              <Text style={styles.metricValue}>
                {metrics.total_columns || "N/A"}
              </Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Missing Values</Text>
              <Text style={styles.metricValue}>
                {metrics.total_missing?.toLocaleString() || "0"}
              </Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Data Types</Text>
              <Text style={styles.metricValue}>
                {metrics.numeric_columns?.length || 0}N /{" "}
                {metrics.categorical_columns?.length || 0}C
              </Text>
            </View>
          </View>

          <Text style={styles.text}>
            <Text style={styles.boldText}>Numeric Columns: </Text>
            {metrics.numeric_columns?.slice(0, 8).join(", ") || "None"}
            {metrics.numeric_columns?.length > 8 ? "..." : ""}
          </Text>
          <Text style={styles.text}>
            <Text style={styles.boldText}>Categorical Columns: </Text>
            {metrics.categorical_columns?.slice(0, 8).join(", ") || "None"}
            {metrics.categorical_columns?.length > 8 ? "..." : ""}
          </Text>
        </View>

        {/* Statistical Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Numeric Features Summary</Text>
          {analysisData?.eda?.numeric_stats
            ?.slice(0, 3)
            .map((stat: any, idx: number) => (
              <View key={idx} style={{ marginBottom: 10 }}>
                <Text style={styles.boldText}>{stat.column}</Text>
                <View style={styles.row}>
                  <Text style={[styles.text, { width: "25%" }]}>
                    Mean: {stat.mean}
                  </Text>
                  <Text style={[styles.text, { width: "25%" }]}>
                    Median: {stat.median}
                  </Text>
                  <Text style={[styles.text, { width: "25%" }]}>
                    Std: {stat.std}
                  </Text>
                  <Text style={[styles.text, { width: "25%" }]}>
                    Range: {stat.min} - {stat.max}
                  </Text>
                </View>
              </View>
            ))}
        </View>

        <Text style={styles.footer}>
          Page 1 of 4 • Generated by Data Analysis Tool
        </Text>
      </Page>

      {/* PAGE 2: AI-Powered Analysis */}
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>AI-Powered Analysis</Text>
        </View>

        {/* Dataset Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dataset Description</Text>
          <Text style={styles.text}>
            {analysisData?.dataset_description || "No description available"}
          </Text>
        </View>

        {/* Target Variable */}
        {targetVar.identified && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Target Variable Identified</Text>
            <Text style={styles.text}>
              <Text style={styles.boldText}>Column: </Text>
              {targetVar.column_name}
            </Text>
            <Text style={styles.text}>
              <Text style={styles.boldText}>Confidence: </Text>
              {targetVar.confidence}
            </Text>
            <Text style={styles.text}>
              <Text style={styles.boldText}>Reason: </Text>
              {targetVar.reason}
            </Text>
          </View>
        )}

        {/* Key Insights */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Insights</Text>
          {analysisData?.key_insights
            ?.slice(0, 5)
            .map((insight: string, idx: number) => (
              <Text key={idx} style={styles.bulletPoint}>
                • {insight}
              </Text>
            ))}
        </View>

        {/* Data Quality */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Quality Assessment</Text>
          <Text style={styles.text}>
            <Text style={styles.boldText}>Completeness: </Text>
            {analysisData?.data_quality?.completeness || "N/A"}
          </Text>
          {analysisData?.data_quality?.potential_issues && (
            <>
              <Text
                style={[styles.boldText, { marginTop: 10, marginBottom: 5 }]}
              >
                Potential Issues:
              </Text>
              {analysisData.data_quality.potential_issues.map(
                (issue: string, idx: number) => (
                  <Text key={idx} style={styles.bulletPoint}>
                    • {issue}
                  </Text>
                )
              )}
            </>
          )}
        </View>

        {/* Top Correlations */}
        {analysisData?.eda?.correlations?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Top Correlations</Text>
            {analysisData.eda.correlations.map((corr: any, idx: number) => (
              <Text key={idx} style={styles.text}>
                <Text style={styles.boldText}>
                  {corr.var1} ↔ {corr.var2}:
                </Text>{" "}
                {corr.correlation > 0 ? "+" : ""}
                {corr.correlation}
              </Text>
            ))}
          </View>
        )}

        <Text style={styles.footer}>
          Page 2 of 4 • Generated by Data Analysis Tool
        </Text>
      </Page>

      {/* PAGE 3: Data Visualizations */}
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>Data Visualizations</Text>
        </View>

        {chartImages.length > 0 ? (
          chartImages.map((chart, idx) => (
            <View key={idx} style={styles.section}>
              <Text style={styles.chartTitle}>{chart.title}</Text>
              <Text style={styles.chartDescription}>{chart.description}</Text>
              {chart.imageData && (
                <Image src={chart.imageData} style={styles.chartImage} />
              )}
            </View>
          ))
        ) : (
          <View style={styles.section}>
            <Text style={styles.text}>
              No visualizations available for this dataset.
            </Text>
          </View>
        )}

        <Text style={styles.footer}>
          Page 3 of 4 • Generated by Data Analysis Tool
        </Text>
      </Page>

      {/* PAGE 4: Recommendations & Column Details */}
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>Recommendations & Details</Text>
        </View>

        {/* Column Information Table */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Column Information (Top 10)</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableCellHeader, { width: "35%" }]}>
                Column Name
              </Text>
              <Text style={[styles.tableCellHeader, { width: "25%" }]}>
                Data Type
              </Text>
              <Text style={[styles.tableCellHeader, { width: "40%" }]}>
                Description
              </Text>
            </View>
            {metrics.column_names
              ?.slice(0, 10)
              .map((col: string, idx: number) => (
                <View key={idx} style={styles.tableRow}>
                  <Text style={[styles.tableCell, { width: "35%" }]}>
                    {col}
                  </Text>
                  <Text style={[styles.tableCell, { width: "25%" }]}>
                    {metrics.column_types?.[col] || "unknown"}
                  </Text>
                  <Text style={[styles.tableCell, { width: "40%" }]}>
                    {analysisData?.column_descriptions?.[col]?.substring(
                      0,
                      35
                    ) || "N/A"}
                  </Text>
                </View>
              ))}
          </View>
        </View>

        {/* Recommended Models */}
        {analysisData?.recommended_models?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recommended ML Models</Text>
            {analysisData.recommended_models.map((model: any, idx: number) => (
              <View key={idx} style={{ marginBottom: 8 }}>
                <Text style={styles.boldText}>
                  {idx + 1}. {model.name}
                </Text>
                <Text style={styles.text}>
                  <Text style={styles.boldText}>Type: </Text>
                  {model.type}
                </Text>
                <Text style={styles.text}>
                  <Text style={styles.boldText}>Expected Accuracy: </Text>
                  {model.accuracy}
                </Text>
                <Text style={[styles.text, { fontSize: 9 }]}>
                  {model.reason}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Recommendations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Next Steps</Text>
          {analysisData?.recommendations?.map((rec: string, idx: number) => (
            <Text key={idx} style={styles.bulletPoint}>
              • {rec}
            </Text>
          ))}
        </View>

        <Text style={styles.footer}>
          Page 4 of 4 • Generated by Data Analysis Tool
        </Text>
      </Page>
    </Document>
  );
};
