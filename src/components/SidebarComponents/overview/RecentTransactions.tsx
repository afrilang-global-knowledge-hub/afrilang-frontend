"use client";

import React from "react";
import Link from "next/link";
import { Card } from "../../ui/overviewui/Card";
import { cn } from "../../../../lib/cn";

export type TransactionStatus = "Completed" | "Pending" | "Failed";

export interface RecentTransactionItem {
  id: string;
  customer: string;
  course: string;
  status: TransactionStatus;
  amount: string;
}

export interface RecentTransactionsProps {
  title?: string;
  subtitle?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  transactions?: RecentTransactionItem[];
  onRowClick?: (transaction: RecentTransactionItem) => void;
  className?: string;
}

const DEFAULT_TRANSACTIONS: RecentTransactionItem[] = [
  {
    id: "txn-1",
    customer: "Olivia Martin",
    course: "Hausa Foundations",
    status: "Completed",
    amount: "$89.00",
  },
  {
    id: "txn-2",
    customer: "Noah Williams",
    course: "Benin for Beginers",
    status: "Completed",
    amount: "$129.00",
  },
  {
    id: "txn-3",
    customer: "Emma Davis",
    course: "Learn Igbo with confidence",
    status: "Pending",
    amount: "$99.00",
  },
  {
    id: "txn-4",
    customer: "Liam Brown",
    course: "Yoruba",
    status: "Completed",
    amount: "$149.00",
  },
];

const STATUS_BADGE_STYLES: Record<TransactionStatus, { pill: string; dot: string }> = {
  Completed: {
    pill: "bg-[#DFF3E8] text-[#16623D]",
    dot: "bg-[#16623D]",
  },
  Pending: {
    pill: "bg-[#FCECD4] text-[#754E15]",
    dot: "bg-[#754E15]",
  },
  Failed: {
    pill: "bg-[#FDE8E8] text-[#9E2D22]",
    dot: "bg-[#9E2D22]",
  },
};

const RecentTransactions: React.FC<RecentTransactionsProps> = ({
  title = "Recent transactions",
  subtitle = "Latest course payment activity",
  viewAllHref = "/payment",
  viewAllLabel = "View all",
  transactions = DEFAULT_TRANSACTIONS,
  onRowClick,
  className,
}) => {
  return (
    <Card
      bgColor="bg-white"
      borderColor="border-[#ECE8F3]"
      className={cn("pt-6 pb-2 font-inter", className)}
    >
      <div className="mb-4 flex items-start justify-between gap-4 px-6">
        <div>
          <h2 className="font-inter text-[15px] font-bold text-[#2B2621]">{title}</h2>
          <p className="mt-0.5 font-inter text-xs text-[#98918A]">{subtitle}</p>
        </div>

        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="shrink-0 font-inter text-xs font-medium text-[#2F1F4D] transition-colors hover:text-[#3A2461]"
          >
            {viewAllLabel}
          </Link>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-y border-[#705B98] bg-[#EEECF1] text-xs font-semibold text-[#17141D]">
              <th className="py-2.5 pr-4 pl-6 font-semibold">Customer</th>
              <th className="px-4 py-2.5 font-semibold">Course</th>
              <th className="px-4 py-2.5 font-semibold">Status</th>
              <th className="py-2.5 pr-6 pl-4 font-semibold">Amount</th>
            </tr>
          </thead>

          <tbody>
            {transactions.map((row) => {
              const badge = STATUS_BADGE_STYLES[row.status];

              return (
                <tr
                  key={row.id}
                  onClick={() => onRowClick?.(row)}
                  className={cn(
                    "border-b border-[#705B98] text-xs whitespace-nowrap transition-colors last:border-b-0 hover:bg-[#FAF9FC]",
                    onRowClick && "cursor-pointer",
                  )}
                >
                  <td className="py-2.5 pr-4 pl-6 font-inter font-normal text-[#716B82]">
                    {row.customer}
                  </td>

                  <td className="px-4 py-2.5 font-inter font-normal text-[#716B82]">
                    {row.course}
                  </td>

                  <td className="px-4 py-2.5 font-inter">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                        badge.pill,
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn("h-1.5 w-1.5 rounded-full", badge.dot)}
                      />
                      {row.status}
                    </span>
                  </td>

                  <td className="py-2.5 pr-6 pl-4 font-inter font-normal text-[#27232F]">
                    {row.amount}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default RecentTransactions;
