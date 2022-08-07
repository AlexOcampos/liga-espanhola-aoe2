import React from "react";

import { RegistrationsProvider } from "../context/registrations_context";
import { RegistrationsList } from "../components";

const AdminGroups = () => {
  return (
    <RegistrationsProvider>
      {
        // GroupsList
        // PendingRegistrations
        // GroupRegistrations list
      }
    </RegistrationsProvider>
  );
};

export default AdminGroups;
