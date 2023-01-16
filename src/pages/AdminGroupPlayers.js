import React from "react";

import { RegistrationsProvider } from "../context/registrations_context";
import { AdminGroupPlayerList } from "../components";
import { useParams } from "react-router-dom";

const AdminGroupPlayers = () => {
  const { groupId } = useParams();
  return (
    <RegistrationsProvider>
      <AdminGroupPlayerList groupId={groupId} />
    </RegistrationsProvider>
  );
};

export default AdminGroupPlayers;
