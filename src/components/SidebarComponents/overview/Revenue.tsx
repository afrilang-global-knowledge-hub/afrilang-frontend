"use client";

import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, Cell, Tooltip } from "recharts";
import { Card } from "../../ui/overviewui/Card";
import { cn } from "../../../../lib/cn";

export interface RevenuePoint {
  month: string;
  amount: number;
  highlight?: boolean;
}

export interface RevenueProps {
  title?: string;
  subtitle?: string;
  growthLabel?: string;
  totalValue?: string;
  periodText?: string;
  data?: RevenuePoint[];
  className?: string;
  barColor?: string;
  activeBarColor?: string;
}

const DEFAULT_REVENUE_DATA: RevenuePoint[] = [
  { month: "Jan", amount: 92 },
  { month: "Feb", amount: 118 },
  { month: "Mar", amount: 102 },
  { month: "Apr", amount: 142 },
  { month: "May", amount: 130 },
  { month: "Jun", amount: 164 },
  { month: "Jul", amount: 138 },
  { month: "Aug", amount: 174 },
  { month: "Sep", amount: 156 },
  { month: "Oct", amount: 186 },
  { month: "Nov", amount: 182 },
  { month: "Dec", amount: 185, highlight: true },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number; payload?: RevenuePoint }>;
}

const RevenueTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-lg border border-[#ECE8F3] bg-white px-3 py-2 text-xs shadow-sm">
      <p className="font-semibold text-[#1E152E]">{item.month}</p>
      <p className="mt-0.5 font-medium text-[#4B2E83]">${item.amount.toLocaleString()}</p>
    </div>
  );
};

const Revenue: React.FC<RevenueProps> = ({
  title = "Revenue",
  subtitle = "Course purchase and subscription revenue",
  growthLabel = "↑ 14.8%",
  totalValue = "$184,620",
  periodText = "Last 12 months",
  data = DEFAULT_REVENUE_DATA,
  className,
  barColor = "#B3A8C8",
  activeBarColor = "#4F3480",
}) => {
  return (
    <Card
      bgColor="bg-white"
      borderColor="border-[#ECE8F3]"
      className={cn("flex flex-col justify-between p-6", className)}
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-inter text-[15px] font-bold text-[#2B2621]">{title}</h2>
            <p className="mt-0.5 font-inter text-xs text-[#98918A]">{subtitle}</p>
          </div>

          {growthLabel && (
            <span className="inline-flex shrink-0 items-center rounded-full bg-[#EAF7EF] px-2.5 py-1 font-inter text-[11px] font-semibold text-[#397752]">
              {growthLabel}
            </span>
          )}
        </div>

        <div className="mt-5 flex items-baseline gap-2.5">
          <span className="font-inter text-[28px] leading-none font-bold tracking-tight text-[#2B2621]">
            {totalValue}
          </span>
          {periodText && (
            <span className="font-inter text-xs text-[#98918A]">{periodText}</span>
          )}
        </div>
      </div>

      <div className="mt-6 h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 4, left: 4, bottom: 0 }}
            barCategoryGap="15%"
          >
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              dy={8}
              tick={{ fill: "#8D867E", fontSize: 11 }}
            />
            <Tooltip
              cursor={{ fill: "rgba(75, 46, 131, 0.04)" }}
              content={<RevenueTooltip />}
            />
            <Bar dataKey="amount" radius={[4, 4, 0, 0]} maxBarSize={72}>
              {data.map((entry, index) => {
                const isLast = index === data.length - 1;
                const fill = entry.highlight || isLast ? activeBarColor : barColor;
                return <Cell key={`bar-${entry.month}`} fill={fill} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default Revenue;
