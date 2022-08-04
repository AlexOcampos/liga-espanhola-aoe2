import React from "react";

import { RegistrationsProvider } from "../context/registrations_context";
import { RegistrationsList } from "../components";

const AdminRegistrations = () => {
  return (
    <RegistrationsProvider>
      <RegistrationsList />
    </RegistrationsProvider>
  );
};

export default AdminRegistrations;
