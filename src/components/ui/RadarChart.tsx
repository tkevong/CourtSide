"use client";

import {
  RadarChart as RechartsRadar,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

const COLORS = ["#E8611A", "#2980B9", "#2D8F4E", "#9B59B6"];

interface PlayerRadarData {
  name: string;
  stats: Record<string, number>;
}

interface RadarChartProps {
  players: PlayerRadarData[];
  statKeys: { key: string; label: string; max: number }[];
}

export function RadarChart({ players, statKeys }: RadarChartProps) {
  const data = statKeys.map((stat) => {
    const point: Record<string, string | number> = { stat: stat.label };
    players.forEach((player) => {
      const raw = player.stats[stat.key] ?? 0;
      point[player.name] = Math.round((raw / stat.max) * 100);
    });
    return point;
  });

  return (
    <ResponsiveContainer width="100%" height={350}>
      <RechartsRadar data={data}>
        <PolarGrid stroke="var(--color-court-light)" />
        <PolarAngleAxis
          dataKey="stat"
          tick={{ fill: "var(--color-court-mid)", fontSize: 12 }}
        />
        <PolarRadiusAxis
          angle={90}
          domain={[0, 100]}
          tick={false}
          axisLine={false}
        />
        {players.map((player, i) => (
          <Radar
            key={player.name}
            name={player.name}
            dataKey={player.name}
            stroke={COLORS[i % COLORS.length]}
            fill={COLORS[i % COLORS.length]}
            fillOpacity={0.15}
            strokeWidth={2}
          />
        ))}
        <Legend />
        <Tooltip />
      </RechartsRadar>
    </ResponsiveContainer>
  );
}
