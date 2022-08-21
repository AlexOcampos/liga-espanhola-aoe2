import React from "react";

import { RegistrationGroupsProvider } from "../context/registrations_groups_context";
import { AdminGroupDragList } from "../components";
import { RegistrationsProvider } from "../context/registrations_context";

const AdminGroups = () => {
  return (
    <RegistrationGroupsProvider>
      <RegistrationsProvider>
        <AdminGroupDragList />
      </RegistrationsProvider>
    </RegistrationGroupsProvider>
  );
};

export default AdminGroups;
