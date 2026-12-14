import React from "react";
import dynamic from "next/dynamic";

const UserDetailModal = dynamic(() => import("@/components/modal/UserDetailModal"));

const ModalImport = () => {
  return (
    <div>
      <UserDetailModal />;
    </div>
  );
};

export default ModalImport;
