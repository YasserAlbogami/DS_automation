/**
 * Utility to convert Plotly charts to base64 images for PDF export
 */

export interface ChartImageData {
  title: string;
  description: string;
  imageData: string;
}

/**
 * Convert a Plotly chart div to base64 image
 * @param plotlyDiv - The div element containing the Plotly chart
 * @param width - Image width in pixels (default: 800)
 * @param height - Image height in pixels (default: 400)
 * @returns Promise<string> - Base64 encoded image data
 */
export async function plotlyToImage(
  plotlyDiv: HTMLElement,
  width: number = 800,
  height: number = 400
): Promise<string> {
  try {
    // Dynamically import Plotly
    const Plotly = await import("plotly.js-dist-min");

    // Convert chart to static image
    const imageData = await Plotly.toImage(plotlyDiv, {
      format: "png",
      width: width,
      height: height,
      scale: 2, // Higher quality
    });

    return imageData;
  } catch (error) {
    console.error("Error converting chart to image:", error);
    return "";
  }
}

/**
 * Capture all visible charts on the page and convert to images
 * @param maxCharts - Maximum number of charts to capture (default: 3)
 * @returns Promise<ChartImageData[]> - Array of chart image data
 */
export async function captureCharts(
  maxCharts: number = 3
): Promise<ChartImageData[]> {
  const chartImages: ChartImageData[] = [];

  try {
    // Find all Plotly chart divs (they have class 'js-plotly-plot')
    const plotlyDivs = document.querySelectorAll(".js-plotly-plot");

    const limit = Math.min(plotlyDivs.length, maxCharts);

    for (let i = 0; i < limit; i++) {
      const plotDiv = plotlyDivs[i] as HTMLElement;

      // Get chart title and description from parent card
      const card = plotDiv.closest("[data-chart-info]");
      const title = card?.getAttribute("data-chart-title") || `Chart ${i + 1}`;
      const description = card?.getAttribute("data-chart-description") || "";

      // Convert to image
      const imageData = await plotlyToImage(plotDiv, 700, 350);

      if (imageData) {
        chartImages.push({
          title,
          description,
          imageData,
        });
      }
    }
  } catch (error) {
    console.error("Error capturing charts:", error);
  }

  return chartImages;
}

/**
 * Alternative method: Capture charts by passing chart configurations
 * This is more reliable as it doesn't depend on DOM elements
 */
export async function convertChartConfigToImage(
  chartData: any,
  chartType: string,
  title: string,
  description: string
): Promise<ChartImageData | null> {
  try {
    // This would require recreating the Plotly chart in memory
    // For simplicity, we'll use the DOM-based approach above
    return null;
  } catch (error) {
    console.error("Error converting chart config:", error);
    return null;
  }
}
