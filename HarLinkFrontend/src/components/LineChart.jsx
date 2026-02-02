// YMA002Q 使用 Chart.js 的折線圖元件
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const LineChart = ({ data, label, unit, color = '#1976d2' }) => {
  const chartData = {
    labels: data?.map((item) => item.time) || [],
    datasets: [
      // 第一條線：主要數據線 (中間那條)
      {
        label: `${label} (${unit})`,
        data: data?.map((item) => item.sensor_value) || [],
        borderColor: color,
        backgroundColor: `${color}33`,
        tension: 0.4,
        pointRadius: 0,
      },
      // 第二條線：上限 (紅色實線)
      {
        label: '上限',
        data: data?.map((item) => item.spc_high) || [],
        borderColor: '#ff0000',
        // borderDash: [5, 5], // 這裡註解掉就是實線
        pointRadius: 0,
      },
      // 第三條線：下限 (藍色實線)
      {
        label: '下限',
        data: data?.map((item) => item.spc_low) || [],
        borderColor: '#0000ff',
        // borderDash: [5, 5], // 這裡註解掉就是實線
        pointRadius: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: false,
      },
    },
  };

  return (
    <div className="h-64 w-full">
      <Line data={chartData} options={options} />
    </div>
  );
};

export default LineChart;
