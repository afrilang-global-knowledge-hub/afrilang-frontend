import React from "react";
import dynamic from "next/dynamic";

const UserDetailModal = dynamic(() => import("@/components/modal/UserDetailModal"));
const PortalInvitation = dynamic(() => import("@/components/modal/PortalInvitation"));
const DeactivateUser = dynamic(() => import("@/components/modal/DeactivateUser"));
const EnrollmentDetails = dynamic(() => import("@/components/modal/EnrollmentDetails"));

const ModalImport = () => {
  return (
    <div>
      <UserDetailModal />;
      <PortalInvitation />
      <DeactivateUser />
      <EnrollmentDetails />
    </div>
  );
};

export default ModalImport;
