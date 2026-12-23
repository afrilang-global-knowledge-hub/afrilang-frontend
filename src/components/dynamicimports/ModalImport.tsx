import React from "react";
import dynamic from "next/dynamic";

const UserDetailModal = dynamic(() => import("@/components/modal/UserDetailModal"));
const PortalInvitation = dynamic(() => import("@/components/modal/PortalInvitation"));
const DeactivateUser = dynamic(() => import("@/components/modal/DeactivateUser"));
const EnrollmentDetails = dynamic(() => import("@/components/modal/EnrollmentDetails"));
const CreateCourseModal = dynamic(() => import("@/components/modal/CreateCourseModal"));
const EditCourseModal = dynamic(() => import("@/components/modal/EditCourseModal"));
const DeleteCourseModal = dynamic(() => import("@/components/modal/DeleteCourseModal"));
const CreateLevelModal = dynamic(() => import("@/components/modal/CreateLevelModal"));

const ModalImport = () => {
  return (
    <div>
      <UserDetailModal />
      <PortalInvitation />
      <DeactivateUser />
      <EnrollmentDetails />
      <CreateCourseModal />
      <EditCourseModal />
      <DeleteCourseModal />
      <CreateLevelModal />
    </div>
  );
};

export default ModalImport;
