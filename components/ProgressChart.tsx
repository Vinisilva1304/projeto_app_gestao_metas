import React from 'react';
import { GoalProgress } from '../types';

interface ProgressChartProps {
  progressRecords: GoalProgress[];
}

const ProgressChart: React.FC<ProgressChartProps> = ({ progressRecords }) => {
  if (progressRecords.length < 1) {
    return null;
  }

  // Combine records on the same day
  const combinedRecordsMap = new Map<string, number>();
  let cumulativeProgress = 0;
  
  // Sort records by date to process them chronologically
  const sortedRecords = [...progressRecords].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  for (const record of sortedRecords) {
    cumulativeProgress += record.value;
    combinedRecordsMap.set(record.date, cumulativeProgress);
  }

  const dataPoints = Array.from(combinedRecordsMap.entries()).map(([date, value]) => ({
    date: new Date(date),
    value
  }));


  const width = 500;
  const height = 150;
  const padding = 20;

  const yMax = 100;
  const xMin = dataPoints[0].date.getTime();
  const xMax = dataPoints[dataPoints.length - 1].date.getTime();
  
  const getX = (date: Date) => {
    if (xMax === xMin) return padding;
    return padding + ((date.getTime() - xMin) / (xMax - xMin)) * (width - 2 * padding);
  };
  
  const getY = (value: number) => {
    return height - padding - (value / yMax) * (height - 2 * padding);
  };
  
  const linePath = dataPoints
    .map((p, i) => {
      const x = getX(p.date);
      const y = getY(p.value);
      return (i === 0 ? 'M' : 'L') + `${x},${y}`;
    })
    .join(' ');
    
  const areaPath = linePath + ` L${getX(dataPoints[dataPoints.length - 1].date)},${height-padding} L${padding},${height-padding} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
      <defs>
        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Y-Axis labels */}
      <text x={padding - 5} y={getY(100) + 3} textAnchor="end" fill="#94a3b8" fontSize="10">100%</text>
      <text x={padding - 5} y={getY(0) + 3} textAnchor="end" fill="#94a3b8" fontSize="10">0%</text>

      {/* Grid Lines */}
      <line x1={padding} y1={getY(100)} x2={width - padding} y2={getY(100)} stroke="#475569" strokeWidth="1" strokeDasharray="2,2"/>
      <line x1={padding} y1={getY(50)} x2={width - padding} y2={getY(50)} stroke="#475569" strokeWidth="1" strokeDasharray="2,2"/>
      <line x1={padding} y1={getY(0)} x2={width - padding} y2={getY(0)} stroke="#475569" strokeWidth="1"/>
      
      {/* Area under the line */}
      <path d={areaPath} fill="url(#areaGradient)" />

      {/* Line */}
      <path d={linePath} fill="none" stroke="#06b6d4" strokeWidth="2" />
      
      {/* Points */}
      {dataPoints.map((p, i) => (
        <circle key={i} cx={getX(p.date)} cy={getY(p.value)} r="3" fill="#06b6d4" stroke="#1e293b" strokeWidth="2" />
      ))}
    </svg>
  );
};

export default ProgressChart;
