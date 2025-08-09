import { Line } from 'react-chartjs-2';
import { useTheme } from '../contexts/ThemeContext';
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Title, Tooltip, Legend);

function WellnessLineChart({ title = "Fitness Progress", labels, dataPoints }) {
  const { theme } = useTheme();

  // Get current CSS variables from document root
  const style = getComputedStyle(document.body);

  const chartColors = {
    text: style.getPropertyValue('--chart-text'),
    grid: style.getPropertyValue('--chart-grid'),
    bg: style.getPropertyValue('--chart-bg'),
    line: style.getPropertyValue('--chart-line'),
  };

  const data = {
    labels,
    datasets: [
      {
        label: title,
        data: dataPoints,
        fill: false,
        borderColor: chartColors.line,
        backgroundColor: chartColors.line,
        tension: 0.4,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: chartColors.text,
        },
      },
      title: {
        display: true,
        text: title,
        color: chartColors.text,
        font: {
          size: 18,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: chartColors.text },
        grid: { color: chartColors.grid },
      },
      y: {
        ticks: { color: chartColors.text },
        grid: { color: chartColors.grid },
      },
    },
  };

  return (
    <div className="card-dashboard mt-4 p-3">
      <Line data={data} options={options} />
    </div>
  );
}

export default WellnessLineChart;
