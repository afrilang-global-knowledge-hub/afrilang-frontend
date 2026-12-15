"use client";

import React, { useState } from "react";
import { IoClose } from "react-icons/io5";
import { FiCheck } from "react-icons/fi";
import { useSettingModal } from "../../../contexts/modal-setting";
import CustomAvatar from "@/components/ui/CustomAvatar";
import { cn } from "../../../lib/cn";

export type EnrollmentModalAccessStatus =
  "Active" | "Trial" | "At risk" | "Expired" | "Exception" | "Revoked";

export interface AccessHistoryEvent {
  id: string;
  title: string;
  subtitle: string;
}

export interface EnrollmentDetailsData {
  id: string;
  courseTitle: string;
  learnerName: string;
  learnerEmail: string;
  avatar?: string | null;
  statusBadge: "Active" | "Trial" | "At risk" | "Expired" | "Exception";
  currentAccessTitle: string;
  currentAccessDescription: string;
  accessGrantedBy: string;
  plan: string;
  enrolledDate: string;
  renewalOrExpiry: string;
  paymentStatus: "Paid" | "Not required" | "Failed" | "Expired" | "Waived";
  eligibleCourses: string;
  history: AccessHistoryEvent[];
}

export interface EnrollmentDetailsProps {
  enrollment?: EnrollmentDetailsData | null;
  onGrantException?: (enrollment: EnrollmentDetailsData) => Promise<void> | void;
  onRevokeAccess?: (enrollment: EnrollmentDetailsData) => Promise<void> | void;
}

const DEFAULT_ENROLLMENT_DETAILS: EnrollmentDetailsData = {
  id: "enr-1",
  courseTitle: "Hausa Foundations",
  learnerName: "Ava Mitchell",
  learnerEmail: "ava.mitchell@example.com",
  statusBadge: "Active",
  currentAccessTitle: "Active",
  currentAccessDescription: "The learner can access all eligible course content.",
  accessGrantedBy: "Subscription",
  plan: "Pro Monthly",
  enrolledDate: "May 12, 2025",
  renewalOrExpiry: "Jun 12, 2025",
  paymentStatus: "Paid",
  eligibleCourses: "All language courses",
  history: [
    {
      id: "hist-1",
      title: "Enrollment created",
      subtitle: "May 12, 2025 · Access granted via subscription",
    },
    {
      id: "hist-2",
      title: "Latest billing check",
      subtitle: "Subscription entitlement confirmed",
    },
    {
      id: "hist-3",
      title: "Next access review",
      subtitle: "Jun 12, 2025",
    },
  ],
};

const STATUS_PILL_STYLES: Record<
  EnrollmentDetailsData["statusBadge"],
  { pill: string; dot: string }
> = {
  Active: {
    pill: "bg-[#DFF3E8] text-[#16623D]",
    dot: "bg-[#16623D]",
  },
  Trial: {
    pill: "bg-[#E6EFFC] text-[#1D5DB0]",
    dot: "bg-[#1D5DB0]",
  },
  "At risk": {
    pill: "bg-[#F9ECCB] text-[#9A5B13]",
    dot: "bg-[#9A5B13]",
  },
  Expired: {
    pill: "bg-[#FBE3E0] text-[#9E2D22]",
    dot: "bg-[#9E2D22]",
  },
  Exception: {
    pill: "bg-[#EFEBF6] text-[#4F3480]",
    dot: "bg-[#4F3480]",
  },
};

const PAYMENT_PILL_STYLES: Record<EnrollmentDetailsData["paymentStatus"], string> = {
  Paid: "bg-[#DCF3E5] text-[#16623D]",
  "Not required": "bg-[#EEECF1] text-[#554F66]",
  Failed: "bg-[#FBE3E0] text-[#9E2D22]",
  Expired: "bg-[#FBE3E0] text-[#9E2D22]",
  Waived: "bg-[#EEECF1] text-[#554F66]",
};

const EnrollmentDetails: React.FC<EnrollmentDetailsProps> = ({
  enrollment = DEFAULT_ENROLLMENT_DETAILS,
  onGrantException,
  onRevokeAccess,
}) => {
  const { modals, toggleModal } = useSettingModal();
  const isOpen = Boolean(modals.enrollmentDetailsModal);

  const [isProcessing, setIsProcessing] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const current = enrollment || DEFAULT_ENROLLMENT_DETAILS;
  const statusPill = STATUS_PILL_STYLES[current.statusBadge];
  const paymentPill = PAYMENT_PILL_STYLES[current.paymentStatus];

  const handleToggleModal = () => {
    if (isProcessing) return;
    setActionFeedback(null);
    toggleModal("enrollmentDetailsModal");
  };

  const handleGrant = async () => {
    setIsProcessing(true);
    setActionFeedback(null);
    try {
      await onGrantException?.(current);
      setActionFeedback("30-day exception granted.");
    } catch {
      setActionFeedback("Unable to grant exception. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRevoke = async () => {
    setIsProcessing(true);
    setActionFeedback(null);
    try {
      await onRevokeAccess?.(current);
      setActionFeedback("Access revoked.");
    } catch {
      setActionFeedback("Unable to revoke access. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className={`${
        isOpen ? "flex" : "hidden"
      } fixed inset-0 z-30 items-center justify-center p-4`}
    >
      <button
        type="button"
        aria-label="Close enrollment details modal"
        onClick={handleToggleModal}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 flex max-h-[92vh] w-full max-w-[460px] flex-col overflow-hidden rounded-[16px] border border-[#ECE8F3] bg-white font-inter shadow-xl transition-all duration-300">
        <div className="flex items-start justify-between gap-4 border-b border-[#E1DDE7] px-6 py-4">
          <div>
            <p className="font-inter text-[10px] font-normal tracking-wider text-[#817B8D] uppercase">
              ENROLLMENT DETAILS
            </p>
            <h2 className="mt-0.5 font-inter text-lg font-bold text-[#27232F]">
              {current.courseTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleToggleModal}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E0EE] text-[#4F3480] transition-colors hover:bg-[#FAF9FC]"
          >
            <IoClose size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="flex items-center gap-3.5 border-b border-[#E1DDE7] px-6 py-4">
            <CustomAvatar
              image={current.avatar || undefined}
              userFullName={current.learnerName}
              alt={current.learnerName}
              isCurrentUser={false}
              disableFileUpload
              showUploadIcon={false}
              showText={false}
              labelClassName="h-11 w-11 shrink-0 border-0 bg-[#D3CCDF] text-[#4F3480] text-xs font-semibold cursor-default"
              imageClassName="flex items-center justify-center bg-[#D3CCDF] text-[#4F3480] text-xs font-semibold opacity-100 group-hover:opacity-100"
            />

            <div className="min-w-0">
              <p className="truncate font-inter text-[13px] font-semibold text-[#27232F]">
                {current.learnerName}
              </p>
              <p className="truncate font-inter text-[11px] text-[#817B8D]">
                {current.learnerEmail}
              </p>
              <span
                className={cn(
                  "mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-medium",
                  statusPill.pill,
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn("h-1.5 w-1.5 rounded-full", statusPill.dot)}
                />
                {current.statusBadge}
              </span>
            </div>
          </div>

          <div className="border-b border-[#E1DDE7] px-6 pt-4">
            <div className="flex items-center gap-3 rounded-[10px] px-4 py-3">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#DFF3E8] text-[#16623D]">
                <FiCheck className="h-3.5 w-3.5" />
              </div>

              <div className="min-w-0">
                <p className="font-inter text-[10px] font-normal text-[#98918A]">
                  Current course access
                </p>
                <p className="mt-0.5 font-inter text-xs font-semibold text-[#27232F]">
                  {current.currentAccessTitle}
                </p>
                <p className="mt-0.5 font-inter text-[11px] text-[#716B82]">
                  {current.currentAccessDescription}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#DFDCE5]/20 px-6 pt-5">
            <h3 className="font-inter text-xs font-semibold text-[#2B2621]">
              Access entitlement
            </h3>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-[10px] border border-[#ECE8F3] bg-white p-3.5">
                <p className="font-inter text-[11px] text-[#817B8D]">Access granted by</p>
                <p className="mt-1 font-inter text-xs font-semibold text-[#27232F]">
                  {current.accessGrantedBy}
                </p>
              </div>

              <div className="rounded-[10px] border border-[#ECE8F3] bg-white p-3.5">
                <p className="font-inter text-[11px] text-[#817B8D]">Plan</p>
                <p className="mt-1 font-inter text-xs font-semibold text-[#27232F]">
                  {current.plan}
                </p>
              </div>

              <div className="rounded-[10px] border border-[#ECE8F3] bg-white p-3.5">
                <p className="font-inter text-[11px] text-[#817B8D]">Enrolled</p>
                <p className="mt-1 font-inter text-xs font-semibold text-[#27232F]">
                  {current.enrolledDate}
                </p>
              </div>

              <div className="rounded-[10px] border border-[#ECE8F3] bg-white p-3.5">
                <p className="font-inter text-[11px] text-[#817B8D]">Renewal / expiry</p>
                <p className="mt-1 font-inter text-xs font-semibold text-[#27232F]">
                  {current.renewalOrExpiry}
                </p>
              </div>

              <div className="rounded-[10px] border border-[#ECE8F3] bg-white p-3.5">
                <p className="font-inter text-[11px] text-[#817B8D]">Payment status</p>
                <span
                  className={cn(
                    "mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-medium",
                    paymentPill,
                  )}
                >
                  <span aria-hidden="true" className="" />
                  {current.paymentStatus}
                </span>
              </div>

              <div className="rounded-[10px] border border-[#ECE8F3] bg-white p-3.5">
                <p className="font-inter text-[11px] text-[#817B8D]">Eligible courses</p>
                <p className="mt-1 font-inter text-xs font-semibold text-[#27232F]">
                  {current.eligibleCourses}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#DFDCE5]/20 px-6 pt-5 pb-6">
            <h3 className="font-inter text-xs font-normal text-[#17141D]">
              Access history
            </h3>

            <div className="relative mt-3.5 space-y-4">
              {current.history.map((item, index) => {
                const isLast = index === current.history.length - 1;
                return (
                  <div key={item.id} className="relative flex items-start gap-3">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2.5 left-[3.5px] h-full w-[1px] bg-[#D3CCDF]"
                      />
                    )}

                    <span
                      aria-hidden="true"
                      className="relative z-10 mt-1 h-2 w-2 shrink-0 rounded-full bg-[#705B98]"
                    />

                    <div className="min-w-0">
                      <p className="font-inter text-xs font-normal text-[#17141D]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 font-inter text-[10px] text-[#716B82]">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-[#DFDCE5]/20 px-6 pt-2 pb-5">
          <div className="rounded-[12px] border border-[#E1DDE7] bg-white p-4">
            <p className="font-inter text-xs font-semibold text-[#17141D]">
              Manage access
            </p>
            <p className="mt-0.5 font-inter text-[10px] text-[#817B8D]">
              Use an exception only when billing or support circumstances require it.
            </p>

            {actionFeedback && (
              <p className="mt-2 font-inter text-[11px] font-medium text-[#4F3480]">
                {actionFeedback}
              </p>
            )}

            <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleGrant}
                className={cn(
                  "cursor-pointer rounded-[8px] border border-[#4F3480] bg-white px-3.5 py-2 font-inter text-xs font-medium text-[#4F3480] transition-colors hover:bg-[#FAF9FC]",
                  isProcessing && "cursor-not-allowed opacity-50",
                )}
              >
                Grant 30-day exception
              </button>

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleRevoke}
                className={cn(
                  "cursor-pointer rounded-[8px] border border-[#C0392B] bg-white px-3.5 py-2 font-inter text-xs font-medium text-[#9B3730] transition-colors hover:bg-[#FDF2F0]",
                  isProcessing && "cursor-not-allowed opacity-50",
                )}
              >
                Revoke access
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnrollmentDetails;
