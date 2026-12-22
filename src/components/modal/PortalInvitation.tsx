"use client";

import React, { useState } from "react";
import { IoClose } from "react-icons/io5";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useSettingModal } from "../../../contexts/modal-setting";
import CustomTextInput from "../ui/customtextinput";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import { cn } from "../../../lib/cn";
import { GoDiamond } from "react-icons/go";
import {
  AdminRoleKey,
  createAdmin,
  CreateAdminDTO,
  CreateAdminResponse,
} from "../../../api/roles";

export type PredefinedAdminRole = AdminRoleKey;

export interface PortalInvitationFormValues {
  fullName: string;
  workEmail: string;
  password: string;
  role: PredefinedAdminRole;
}

export interface PortalInvitationProps {
  onInviteSubmit?: (
    values: PortalInvitationFormValues,
    createdResponse?: CreateAdminResponse,
  ) => Promise<void> | void;
  roleOptions?: DropdownOption[];
}

const DEFAULT_ROLE_OPTIONS: DropdownOption[] = [
  { value: "content_manager", label: "Admin / Content Manager" },
  { value: "super_admin", label: "Super Admin" },
  { value: "read_only", label: "Read Only" },
];

const PortalInvitation: React.FC<PortalInvitationProps> = ({
  onInviteSubmit,
  roleOptions = DEFAULT_ROLE_OPTIONS,
}) => {
  const queryClient = useQueryClient();
  const { modals, toggleModal } = useSettingModal();
  const isOpen = Boolean(modals.portalInvitationModal);

  const [fullName, setFullName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<PredefinedAdminRole>("content_manager");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetForm = () => {
    setFullName("");
    setWorkEmail("");
    setPassword("");
    setRole("content_manager");
    setErrorMessage(null);
  };

  const handleToggleModal = () => {
    toggleModal("portalInvitationModal");
    resetForm();
  };

  const createAdminMutation = useMutation<
    CreateAdminResponse,
    Error,
    { dto: CreateAdminDTO; formValues: PortalInvitationFormValues }
  >({
    mutationFn: ({ dto }) => createAdmin(dto),
    onSuccess: async (response, { formValues }) => {
      const successMsg = response.message || "Admin created successfully";
      toast.success(successMsg);

      await queryClient.invalidateQueries({ queryKey: ["admins"] });
      await onInviteSubmit?.(formValues, response);
      handleToggleModal();
    },
    onError: (error) => {
      const msg = error.message || "Unable to send invitation. Please try again.";
      setErrorMessage(msg);
      toast.error(msg);
    },
  });

  const isSubmitting = createAdminMutation.isPending;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!fullName.trim() || !workEmail.trim() || !password.trim()) {
      setErrorMessage("Please fill in full name, work email, and password.");
      return;
    }

    setErrorMessage(null);

    const formValues: PortalInvitationFormValues = {
      fullName: fullName.trim(),
      workEmail: workEmail.trim(),
      password,
      role,
    };

    const dto: CreateAdminDTO = {
      fullName: formValues.fullName,
      email: formValues.workEmail,
      password: formValues.password,
      role: formValues.role,
    };

    createAdminMutation.mutate({ dto, formValues });
  };

  return (
    <div
      className={`${
        isOpen ? "flex" : "hidden"
      } fixed inset-0 z-30 items-center justify-center p-4`}
    >
      <button
        type="button"
        aria-label="Close add admin user modal"
        onClick={handleToggleModal}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 max-h-[120vh] w-full max-w-[540px] overflow-y-auto rounded-[16px] border border-[#ECE8F3] bg-white font-inter shadow-xl transition-all duration-300">
        <div className="flex items-start justify-between gap-4 border-b border-[#E1DDE7] px-6 py-4">
          <div>
            <p className="font-inter text-[11px] text-[#817B8D]">Portal invitation</p>
            <h2 className="mt-0.5 font-inter text-lg font-bold text-[#27232F]">
              Add admin user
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

        <div className="bg-[#DFDCE5]/20 p-6 pb-0">
          <div className="flex items-center gap-3 rounded-[10px] border border-[#D3CCDF] bg-[#F4F1F8] px-4 py-3">
            <GoDiamond className="h-4 w-4 shrink-0 text-[#4F3480]" />
            <div>
              <p className="font-inter text-xs font-semibold text-[#403A4A]">
                Authorised access only
              </p>
              <p className="mt-0.5 font-inter text-[11px] text-[#817B8D]">
                New admins receive portal access based on the predefined role selected
                below.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-4">
            <div className="space-y-3.5 pb-4">
              <CustomTextInput
                id="admin-full-name"
                label="Full name"
                type="text"
                value={fullName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFullName(e.target.value)
                }
                placeholder="e.g. Nia Adeyemi"
                labelClassName="mb-1 text-xs font-medium text-[#17141D]"
                inputClassName="rounded-[8px] border-[#E5E0EE] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                placeholderColor="placeholder:text-[#716B82]"
              />

              <CustomTextInput
                id="admin-work-email"
                label="Work email"
                type="email"
                value={workEmail}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setWorkEmail(e.target.value)
                }
                placeholder="name@afrilang.com"
                labelClassName="mb-1 text-xs font-medium text-[#17141D]"
                inputClassName="rounded-[8px] border-[#E5E0EE] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                placeholderColor="placeholder:text-[#716B82]"
              />

              <CustomTextInput
                id="admin-password"
                label="Password"
                type="password"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setPassword(e.target.value)
                }
                placeholder="Enter password"
                labelClassName="mb-1 text-xs font-medium text-[#17141D]"
                inputClassName="rounded-[8px] border-[#E5E0EE] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                placeholderColor="placeholder:text-[#716B82]"
              />

              <div>
                <label className="mb-1 block font-inter text-xs font-medium text-[#211D19]">
                  Predefined role
                </label>
                <Dropdown
                  options={roleOptions}
                  value={role}
                  onChange={(nextRole) => setRole(nextRole as PredefinedAdminRole)}
                  bgColor="bg-white"
                  borderColor="border-[#E5E0EE]"
                  activeBorderColor="border-[#4F3480]"
                  textColor="text-[#17141D]"
                  chevronColor="text-[#4B5563]"
                />
              </div>

              <div className="border-l-2 border-[#705B98] bg-[#FAF9FC] px-3.5 py-2.5">
                <p className="font-inter text-[11px] text-[#403A4A]">
                  Role access is applied automatically
                </p>
                <p className="mt-0.5 font-inter text-[9px] leading-relaxed text-[#817B8D]">
                  Super Admin has full administrative access. Admin / Content Manager
                  receives limited content and user access. Read Only has view-only
                  access.
                </p>
              </div>
            </div>

            <div className="-mx-6 border-t border-[#E1DDE7] bg-white px-6 py-4">
              {errorMessage && (
                <p className="mb-2 font-inter text-xs text-[#9E2D22]">{errorMessage}</p>
              )}

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleToggleModal}
                  className={cn(
                    "cursor-pointer rounded-[8px] border border-[#E5E0EE] bg-white px-4 py-2 font-inter text-xs font-medium text-[#211D19] transition-colors hover:bg-[#FAF9FC]",
                    isSubmitting && "cursor-not-allowed opacity-50",
                  )}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={cn(
                    "cursor-pointer rounded-[8px] bg-[#4F3480] px-4 py-2 font-inter text-xs font-medium text-white transition-colors hover:bg-[#4F3480]",
                    isSubmitting && "cursor-not-allowed opacity-60",
                  )}
                >
                  {isSubmitting ? "Sending..." : "Send invite"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PortalInvitation;
