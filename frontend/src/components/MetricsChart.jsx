import { useEffect, useRef } from "react";
import { Chart, BarElement, BarController, CategoryScale, LinearScale, Tooltip, Legend } from "chart.js";

Chart.register(BarElement, BarController, CategoryScale, LinearScale, Tooltip, Legend);

export default function MetricsChart({ scores }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();

    const labels = ["Model A", "Model B", "Model C"];
    const dataValues = [
      scores?.[0]?.similarityScore ?? 0,
      scores?.[1]?.similarityScore ?? 0,
      scores?.[2]?.similarityScore ?? 0,
    ];

    chartRef.current = new Chart(canvasRef.current, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Similarity Score",
            data: dataValues,
            backgroundColor: ["#3b82f6", "#2563eb", "#60a5fa"],
            borderRadius: 8,
            barPercentage: 0.6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            labels: { color: "#334155", font: { size: 12 } },
          },
          tooltip: {
            callbacks: {
              label: (context) => `${context.dataset.label}: ${context.parsed.y}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#475569", font: { size: 12 } },
          },
          y: {
            beginAtZero: true,
            grid: { color: "#e2e8f0" },
            ticks: { color: "#475569", stepSize: 0.2, font: { size: 12 } },
          },
        },
      },
    });

    return () => chartRef.current?.destroy();
  }, [scores]);

  return (
    <div style={styles.wrapper}>
      <div style={styles.chartBox}>
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    background: "#ffffff",
    borderRadius: "20px",
    padding: "1.25rem",
    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
  },
  chartBox: {
    position: "relative",
    minHeight: "320px",
  },
};
