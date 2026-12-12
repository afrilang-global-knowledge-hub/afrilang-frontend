"use client";

import React from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Card } from "../../ui/overviewui/Card";
import { cn } from "../../../../lib/cn";

export interface ActivitySlice {
  name: string;
  value: number;
  color: string;
}

export interface ActivityProps {
  title?: string;
  subtitle?: string;
  centerValue?: string;
  centerLabel?: string;
  data?: ActivitySlice[];
  className?: string;
}

const DEFAULT_ACTIVITY_DATA: ActivitySlice[] = [
  {
    name: "Active learners",
    value: 8742,
    color: "#4F3480",
  },
  {
    name: "Inactive learners",
    value: 3738,
    color: "#B3A8C8",
  },
];

interface ActivityTooltipProps {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; payload?: ActivitySlice }>;
}

const ActivityTooltip: React.FC<ActivityTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-lg border border-[#ECE8F3] bg-white px-3 py-2 text-xs shadow-sm">
      <p className="font-semibold text-[#1E152E]">{item.name}</p>
      <p className="mt-0.5 font-medium text-[#4B2E83]">{item.value.toLocaleString()}</p>
    </div>
  );
};

const Activity: React.FC<ActivityProps> = ({
  title = "Enrollment activity",
  subtitle = "Learning engagement",
  centerValue = "72%",
  centerLabel = "Active",
  data = DEFAULT_ACTIVITY_DATA,
  className,
}) => {
  const activeSlice = data[0];
  const inactiveSlice = data[1];

  return (
    <Card
      bgColor="bg-white"
      borderColor="border-[#ECE8F3]"
      className={cn("flex flex-col justify-between p-6", className)}
    >
      <div>
        <h2 className="font-inter text-[15px] font-semibold text-[#2B2621]">{title}</h2>
        <p className="mt-0.5 font-inter text-xs text-[#98918A]">{subtitle}</p>
      </div>

      <div className="relative mx-auto my-4 flex h-[200px] w-[200px] items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            {inactiveSlice && (
              <Pie
                data={[inactiveSlice]}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                startAngle={90}
                endAngle={-270}
                innerRadius={70}
                outerRadius={92}
                stroke="none"
                isAnimationActive={false}
              >
                <Cell fill={inactiveSlice.color} />
              </Pie>
            )}

            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              startAngle={125}
              endAngle={-235}
              innerRadius={70}
              outerRadius={92}
              cornerRadius={14}
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={index === 0 ? entry.color : "transparent"} />
              ))}
            </Pie>

            <Tooltip content={<ActivityTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-inter text-[28px] leading-none font-bold tracking-tight text-[#2B2621]">
            {centerValue}
          </span>
          <span className="mt-1 font-inter text-xs text-[#B3A8C8]">{centerLabel}</span>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="font-inter text-[#756E67]">{item.name}</span>
            </div>
            <span className="font-inter font-medium text-[#2B2621]">
              {item.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default Activity;
