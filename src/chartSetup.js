import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Filler, Tooltip, Legend);

const INK = '#5f6a4c';
const GRID = '#e9eedd';

function axis(title, extra = {}) {
  return {
    grid: { color: GRID },
    ticks: { color: INK },
    ...(title ? { title: { display: true, text: title, color: INK, font: { weight: 'bold' } } } : {}),
    ...extra,
  };
}

export function chartOptions({ xTitle, yTitle, xLinear = false, hideY = false, scales = true, legend = true } = {}) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    color: INK,
    plugins: {
      legend: {
        display: legend,
        position: 'bottom',
        labels: { color: INK, boxWidth: 14, padding: 18 },
      },
      tooltip: {
        backgroundColor: '#322c20',
        titleColor: '#ffffff',
        bodyColor: '#fffefa',
        padding: 12,
      },
    },
    ...(scales ? {
      scales: {
        x: axis(xTitle, xLinear ? { type: 'linear' } : {}),
        y: hideY ? { display: false, beginAtZero: true } : axis(yTitle),
      },
    } : {}),
  };
}
