import React from 'react';
import { cn } from '@/lib/utils';

interface ChartData {
  label: string;
  value: number;
}

interface ChartProps {
  data: ChartData[];
  type?: 'bar' | 'line';
  className?: string;
  width?: number;
  height?: number;
}

export const Chart: React.FC<ChartProps> = ({
  data,
  type = 'bar',
  className,
  width = 400,
  height = 200,
}) => {
  const maxValue = Math.max(...data.map(d => d.value));
  const barWidth = width / data.length;

  return (
    <div className={cn('border rounded-md p-4', className)}>
      <svg width={width} height={height} className="overflow-visible">
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * (height - 40);
          const x = index * barWidth;
          const y = height - 40 - barHeight;

          return (
            <g key={index}>
              {type === 'bar' ? (
                <rect
                  x={x + 5}
                  y={y}
                  width={barWidth - 10}
                  height={barHeight}
                  fill="hsl(var(--primary))"
                  className="hover:opacity-80 transition-opacity"
                />
              ) : (
                <circle
                  cx={x + barWidth / 2}
                  cy={y}
                  r={4}
                  fill="hsl(var(--primary))"
                />
              )}
              <text
                x={x + barWidth / 2}
                y={height - 20}
                textAnchor="middle"
                className="text-xs fill-muted-foreground"
              >
                {item.label}
              </text>
              <text
                x={x + barWidth / 2}
                y={y - 5}
                textAnchor="middle"
                className="text-xs fill-foreground"
              >
                {item.value}
              </text>
            </g>
          );
        })}
        {/* Y-axis */}
        <line x1={0} y1={0} x2={0} y2={height - 40} stroke="hsl(var(--border))" />
        <line x1={0} y1={height - 40} x2={width} y2={height - 40} stroke="hsl(var(--border))" />
      </svg>
    </div>
  );
};