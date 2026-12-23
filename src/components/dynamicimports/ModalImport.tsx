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
const CreateUnitModal = dynamic(() => import("@/components/modal/CreateUnitModal"));
const EditLevelModal = dynamic(() => import("@/components/modal/EditLevelModal"));
const EditUnitModal = dynamic(() => import("@/components/modal/EditUnitModal"));
const UnitDrillModal = dynamic(() => import("@/components/modal/UnitDrillModal"));
const UnitLearnModal = dynamic(() => import("@/components/modal/UnitLearnModal"));
const UnitGuideModal = dynamic(() => import("@/components/modal/UnitGuideModal"));
const EditGemModal = dynamic(() => import("@/components/modal/EditGemModal"));
const UnpublishUnitModal = dynamic(() => import("@/components/modal/UnpublishUnitModal"));
const PublishUnitModal = dynamic(() => import("@/components/modal/PublishUnitModal"));
const DeleteUnitModal = dynamic(() => import("@/components/modal/DeleteUnitModal"));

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
      <CreateUnitModal />
      <EditLevelModal />
      <EditUnitModal />
      <UnitDrillModal />
      <UnitLearnModal />
      <UnitGuideModal />
      <EditGemModal />
      <UnpublishUnitModal />
      <PublishUnitModal />
      <DeleteUnitModal />
    </div>
  );
};

export default ModalImport;
