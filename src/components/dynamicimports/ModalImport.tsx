import React from "react";
import dynamic from "next/dynamic";

const UserDetailModal = dynamic(() => import("@/components/modal/UserDetailModal"));
const PortalInvitation = dynamic(() => import("@/components/modal/PortalInvitation"));
const DeactivateUser = dynamic(() => import("@/components/modal/DeactivateUser"));

const ModalImport = () => {
  return (
    <div>
      <UserDetailModal />;
      <PortalInvitation />
      <DeactivateUser />
    </div>
  );
};

export default ModalImport;
