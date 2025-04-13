import React, { useState, useEffect, useMemo } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import styled from "styled-components";
import {
  BsFillHandThumbsUpFill,
  BsFillHandThumbsDownFill,
  BsBanFill,
} from "react-icons/bs";
import { TbZoomFilled } from "react-icons/tb";
import { FaHourglass } from "react-icons/fa";
import {
  Card,
  Row,
  Col,
  Button,
  Input,
  Space,
  Typography,
  Avatar,
  Tooltip,
  Modal,
  Spin,
  message,
} from "antd";
import { UserDeleteOutlined } from "@ant-design/icons";
import { useNavContext } from "../context/nav_context";
import { useTournamentData } from "../hooks/useTournamentData";
import {
  PENDING,
  REV_IN_PROGRESS,
  APPROBED,
  REJECTED,
  BANNED,
  api_v3_update_player_admin,
  api_v3_update_player_tournament_status_admin,
} from "../utils/constants";
import { TournamentHistory, Aoe2InfoPopup, Loading } from "../components/";
import UserFormFields from "./form/UserFormFields";

const StyledStatusButton = styled(Button)`
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  background-color: ${(props) =>
    props.$isActive ? props.$buttonColor : "transparent"};
  border-color: ${(props) => props.$buttonColor};
  color: ${(props) => (props.$isActive ? "#fff" : props.$buttonColor)};

  &:hover {
    background-color: ${(props) =>
      props.$isActive ? props.$buttonColor : "rgba(255,255,255,0.1)"};
    border-color: ${(props) => props.$buttonColor};
    color: ${(props) => (props.$isActive ? "#fff" : props.$buttonColor)};
  }

  &:focus {
    background-color: ${(props) =>
      props.$isActive ? props.$buttonColor : "transparent"};
    border-color: ${(props) => props.$buttonColor};
    color: ${(props) => (props.$isActive ? "#fff" : props.$buttonColor)};
  }
`;

const StyledCard = styled(Card)`
  &.ant-card {
    background-color: #1f1f1f;
    border-color: #434343;
    margin-bottom: 16px;

    &:hover {
      border-color: #177ddc;
      background-color: #262626;
    }
  }
`;

const { TextArea } = Input;
const { Title, Text } = Typography;

axios.defaults.headers.post["Access-Control-Allow-Origin"] = "*";

// Constants
const DEFAULT_CLAN = {
  clanId: -1,
  name: "<No tengo clan>",
  image: "",
};

const REGISTRATION_STATUS_ICONS = {
  [PENDING]: { Icon: FaHourglass, title: "Pendiente revisar" },
  [REV_IN_PROGRESS]: { Icon: TbZoomFilled, title: "Revisión en curso" },
  [APPROBED]: { Icon: BsFillHandThumbsUpFill, title: "Aceptado" },
  [REJECTED]: { Icon: BsFillHandThumbsDownFill, title: "Rechazado" },
  [BANNED]: { Icon: BsBanFill, title: "Baneado" },
};

const AOE2_RESOURCES = [
  {
    url: "https://aoe2.net/#aoe2de-profile-",
    icon: "aoe2net.png",
    alt: "AoE2 Net",
  },
  {
    url: "https://smurf.new-chapter.eu/check_player?player_id=",
    icon: "smurf.svg",
    alt: "Smurf database",
  },
  {
    url: "https://www.aoe2insights.com/user/",
    icon: "aoe2insights.webp",
    alt: "AoE2 Insights",
  },
  {
    url: "https://aoe2.gg/profile/",
    icon: "aoe2_gg.svg",
    alt: "AoE2.gg",
  },
];

// Helper functions
const getStatusClass = (status) => {
  const statusClasses = {
    [PENDING]: "reg-pend",
    [REV_IN_PROGRESS]: "reg-prog",
    [APPROBED]: "reg-acep",
    [REJECTED]: "reg-reje",
    [BANNED]: "reg-bann",
  };
  return statusClasses[status] || "";
};

const RegistrationsItem = ({
  registration,
  tournamentId,
  clans,
  clansInProgress,
  clansError,
}) => {
  const { accessToken } = useNavContext();
  const {
    loading: loadingTournaments,
    error: errorTournaments,
    tournaments,
  } = useTournamentData();

  const [uiState, setUiState] = useState({
    openPopup: false,
    showClanSelector: false,
    showAvatarEdit: false,
  });

  const [saveState, setSaveState] = useState({
    showButton: false,
    inProgress: false,
    done: false,
    error: false,
  });

  const [clanState, setClanState] = useState({
    id: -1,
    name: "",
    image: "",
  });

  const [editedRegistration, setEditedRegistration] = useState({
    ...registration,
  });

  const [tournamentState, setTournamentState] = useState({
    status: "",
    comments: "",
  });

  // Initialize tournament data when component mounts
  useEffect(() => {
    const tournament = registration.tournamentHistory.find(
      (t) => t.tournamentId === tournamentId
    );

    if (tournament) {
      setTournamentState({
        status: tournament.status || "",
        comments: tournament.comments || "",
      });
    }

    // Ensure tournament has registerConditions
    setEditedRegistration((prev) => {
      const updated = { ...prev };
      const tournamentIndex = updated.tournamentHistory.findIndex(
        (t) => t.tournamentId === tournamentId
      );

      if (tournamentIndex !== -1) {
        if (!updated.tournamentHistory[tournamentIndex].registerConditions) {
          updated.tournamentHistory[tournamentIndex].registerConditions = [];
        }
      }

      return updated;
    });
  }, [registration.tournamentHistory, tournamentId]);

  useEffect(() => {
    if (saveState.done) {
      setTimeout(() => {
        setSaveState((prev) => ({ ...prev, done: false, showButton: false }));
      }, 3000);
    }
  }, [saveState.done]);

  const handleChangeForm = (e) => {
    const { name, value } = e.target;
    setSaveState((prev) => ({ ...prev, showButton: true }));
    setEditedRegistration((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRegStatusChange = (status) => {
    if (tournamentState.status) {
      setSaveState((prev) => ({ ...prev, showButton: true }));
      setTournamentState((prev) => ({ ...prev, status }));
    }
  };

  const handleCommentChange = (e) => {
    const { value } = e.target;
    setSaveState((prev) => ({ ...prev, showButton: true }));
    setTournamentState((prev) => ({ ...prev, comments: value }));
  };

  const handleRegChange = (name) => {
    setSaveState((prev) => ({ ...prev, showButton: true }));

    setEditedRegistration((prev) => {
      const updated = { ...prev };
      const tournamentIndex = updated.tournamentHistory.findIndex(
        (t) => t.tournamentId === tournamentId
      );

      if (tournamentIndex !== -1) {
        const tournament = updated.tournamentHistory[tournamentIndex];
        const conditionIndex = tournament.registerConditions.findIndex(
          (c) => c.name === name
        );

        if (conditionIndex !== -1) {
          // Toggle existing condition
          tournament.registerConditions[conditionIndex].value =
            !tournament.registerConditions[conditionIndex].value;
        } else {
          // Add new condition
          tournament.registerConditions.push({
            name,
            value: true,
          });
        }
      }

      return updated;
    });
  };

  const saveRegister = async () => {
    setSaveState((prev) => ({ ...prev, inProgress: true, error: false }));

    try {
      const new_reg_info = { ...editedRegistration, clanId: clanState.id };
      const tournamentIndex = new_reg_info.tournamentHistory.findIndex(
        (tournament) => tournament.tournamentId === tournamentId
      );

      const tournamentInfo = {
        ...new_reg_info.tournamentHistory[tournamentIndex],
        status: tournamentState.status,
        comments: tournamentState.comments,
      };

      if (tournamentIndex !== -1) {
        new_reg_info.tournamentHistory[tournamentIndex] = tournamentInfo;
      }

      const access_token = accessToken || localStorage.getItem("access_token");
      if (!access_token) {
        console.error(
          "RegistrationsContext :: fetchRegistrations -> it's necessary to be logged in"
        );
        return false;
      }

      const config = { headers: { Authorization: `Bearer ${access_token}` } };
      const [response, response2] = await Promise.all([
        axios.put(
          api_v3_update_player_admin(new_reg_info.playerId),
          new_reg_info,
          config
        ),
        axios.put(
          api_v3_update_player_tournament_status_admin(
            new_reg_info.playerId,
            tournamentId
          ),
          tournamentInfo,
          config
        ),
      ]);

      if (response.status === 200 && response2.status === 200) {
        setSaveState((prev) => ({
          ...prev,
          inProgress: false,
          error: false,
          done: true,
        }));
        return true;
      }

      console.error(
        `Save failed: (${response.status}) ${JSON.stringify(response.data)}, ` +
          `(${response2.status}) ${JSON.stringify(response2.data)}`
      );
      setSaveState((prev) => ({
        ...prev,
        inProgress: false,
        error: true,
        done: false,
      }));
      return false;
    } catch (error) {
      console.error("Save failed:", error);
      setSaveState((prev) => ({
        ...prev,
        inProgress: false,
        error: true,
        done: false,
      }));
      return false;
    }
  };

  const selectClan = (clan_id) => {
    if (!clansError && !clansInProgress && clans) {
      const clan =
        clans.find((c) => c.clanId === clan_id) ||
        clans.find((c) => c.name === "<No tengo clan>") ||
        DEFAULT_CLAN;

      setClanState({
        id: clan.clanId,
        name: clan.name,
        image: clan.image,
      });
    }

    setUiState((prev) => ({ ...prev, showClanSelector: false }));
    setSaveState((prev) => ({ ...prev, showButton: true }));
  };

  // Initialize clan state
  useEffect(() => {
    if (!clansError && !clansInProgress && clans) {
      const clan =
        clans.find((c) => c.clanId === editedRegistration.clanId) ||
        clans.find((c) => c.name === "<No tengo clan>") ||
        DEFAULT_CLAN;

      setClanState({
        id: clan.clanId,
        name: clan.name,
        image: clan.image,
      });
    }
  }, [clans, clansError, clansInProgress, editedRegistration.clanId]);

  return (
    <Card
      style={{
        margin: "0.5rem",
        padding: "1rem",
        borderRadius: "8px",
        background: "#141414",
        border: "1px solid #303030",
      }}
    >
      <Title level={3} style={{ color: "#fff", marginBottom: "24px" }}>
        {editedRegistration.username}
      </Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Space direction="vertical" align="center" style={{ width: "100%" }}>
            <Tooltip title="Click para editar avatar">
              {editedRegistration.discordAvatarURL ? (
                <Avatar
                  size={{ xs: 120, sm: 160 }}
                  src={editedRegistration.discordAvatarURL}
                  alt={editedRegistration.discordUsername}
                  style={{ cursor: "pointer" }}
                  onClick={() =>
                    setUiState((prev) => ({ ...prev, showAvatarEdit: true }))
                  }
                />
              ) : (
                <Avatar
                  size={{ xs: 120, sm: 160 }}
                  icon={<UserDeleteOutlined style={{ fontSize: "64px" }} />}
                  style={{ cursor: "pointer" }}
                  onClick={() =>
                    setUiState((prev) => ({ ...prev, showAvatarEdit: true }))
                  }
                />
              )}
            </Tooltip>
            {clanState.image && (
              <Tooltip title="Click para cambiar clan">
                <Avatar
                  size={100}
                  src={clanState.image}
                  alt={clanState.name}
                  onClick={() =>
                    setUiState((prev) => ({ ...prev, showClanSelector: true }))
                  }
                  style={{ cursor: "pointer", marginTop: "16px" }}
                />
              </Tooltip>
            )}
            <Space
              direction="vertical"
              style={{ marginTop: "16px", width: "100%" }}
            >
              <Button
                type="default"
                style={{ width: "100%" }}
                onClick={() => {
                  navigator.clipboard.writeText(editedRegistration.playerId);
                  message.success("ID copiado al portapapeles");
                }}
              >
                ID: {editedRegistration.playerId}
              </Button>
              <Button
                type="default"
                style={{ width: "100%" }}
                onClick={() => {
                  navigator.clipboard.writeText(
                    editedRegistration.discordUsername
                  );
                  message.success("Discord copiado al portapapeles");
                }}
              >
                Discord: {editedRegistration.discordUsername}
              </Button>
            </Space>
          </Space>
        </Col>
        <Col
          xs={24}
          sm={16}
          style={{ display: "flex", alignItems: "flex-start" }}
        >
          <UserFormFields
            style={{ width: "100%" }}
            editedRegistration={editedRegistration}
            onInputChange={handleChangeForm}
            AOE2_RESOURCES={AOE2_RESOURCES}
            setOpenPopup={(open) =>
              setUiState((prev) => ({ ...prev, openPopup: open }))
            }
          />
        </Col>
      </Row>
      <Modal
        className="dark-theme-modal"
        style={{
          top: 20,
          maxWidth: "90vw",
          width: "90vw",
        }}
        centered
        width="90vw"
        styles={{
          body: {
            background: "#141414",
            padding: "24px",
            color: "#fff",
          },
          header: {
            background: "#141414",
            borderBottom: "1px solid #303030",
          },
          mask: {
            backgroundColor: "rgba(0, 0, 0, 0.85)",
          },
          content: {
            background: "#141414",
            borderRadius: "8px",
            boxShadow: "0 0 8px rgba(0,0,0,0.3)",
          },
          wrapper: {
            background: "#141414",
          },
        }}
        title={null}
        open={uiState.openPopup}
        onCancel={() => setUiState((prev) => ({ ...prev, openPopup: false }))}
        footer={null}
      >
        <Aoe2InfoPopup
          setOpenPopup={(open) =>
            setUiState((prev) => ({ ...prev, openPopup: open }))
          }
          user={editedRegistration}
        />
      </Modal>

      <Row style={{ marginTop: "24px" }}>
        <Col span={24}>
          <Title level={4} style={{ color: "#fff" }}>
            Historial de Torneos:
          </Title>
          {loadingTournaments ? (
            <Spin />
          ) : errorTournaments ? (
            <Text type="danger" style={{ color: "#ff4d4f" }}>
              Error cargando los torneos
            </Text>
          ) : (
            <TournamentHistory
              tournamentHistory={editedRegistration.tournamentHistory}
              tournaments={tournaments || []}
            />
          )}
        </Col>
      </Row>

      <Row style={{ marginTop: "24px" }}>
        <Col span={24}>
          <Title level={4} style={{ color: "#fff" }}>
            Estado registro:
          </Title>
          {tournamentState.status ? (
            <TextArea
              placeholder="Comentarios"
              value={tournamentState.comments || ""}
              onChange={(e) => handleCommentChange(e)}
              style={{
                height: 150,
                marginTop: "16px",
                backgroundColor: "#1f1f1f",
                borderColor: "#434343",
                color: "#fff",
              }}
            />
          ) : (
            <Text style={{ color: "#fff" }}>
              El jugador no está registrado en el torneo
            </Text>
          )}
        </Col>
      </Row>

      <Row style={{ marginTop: "24px" }} justify="center">
        <Col>
          <Space size="large" align="center">
            {saveState.showButton && (
              <Button
                type="primary"
                onClick={saveRegister}
                loading={saveState.inProgress}
                danger={saveState.error}
              >
                {!saveState.inProgress && !saveState.error && !saveState.done
                  ? "Guardar cambios"
                  : saveState.error
                  ? "ERROR! Reintentar"
                  : saveState.done
                  ? "GUARDADOS!!!"
                  : null}
              </Button>
            )}
            {Object.entries(REGISTRATION_STATUS_ICONS).map(
              ([status, { Icon, title }]) => {
                const isActive = tournamentState.status === status;
                const getButtonColor = () => {
                  switch (status) {
                    case PENDING:
                      return "#faad14"; // Warning yellow
                    case REV_IN_PROGRESS:
                      return "#1890ff"; // Processing blue
                    case APPROBED:
                      return "#52c41a"; // Success green
                    case REJECTED:
                      return "#ff4d4f"; // Error red
                    case BANNED:
                      return "#cf1322"; // Dark red
                    default:
                      return "#d9d9d9"; // Default gray
                  }
                };

                return (
                  <Tooltip key={status} title={title}>
                    <StyledStatusButton
                      $isActive={isActive}
                      $buttonColor={getButtonColor()}
                      type={isActive ? "primary" : "default"}
                      onClick={() => handleRegStatusChange(status)}
                      disabled={!tournamentState.status}
                      icon={<Icon size={20} />}
                    />
                  </Tooltip>
                );
              }
            )}
          </Space>
        </Col>
      </Row>

      <Modal
        className="dark-theme-modal"
        style={{
          top: 20,
          maxWidth: "90vw",
          width: "90vw",
        }}
        centered
        width="90vw"
        styles={{
          body: {
            background: "#141414",
            padding: "24px",
            color: "#fff",
          },
          header: {
            background: "#141414",
            borderBottom: "1px solid #303030",
          },
          mask: {
            backgroundColor: "rgba(0, 0, 0, 0.85)",
          },
          content: {
            background: "#141414",
            borderRadius: "8px",
            boxShadow: "0 0 8px rgba(0,0,0,0.3)",
          },
          wrapper: {
            background: "#141414",
          },
        }}
        title={null}
        open={uiState.showClanSelector}
        onCancel={() =>
          setUiState((prev) => ({ ...prev, showClanSelector: false }))
        }
        footer={null}
      >
        <Row gutter={[16, 16]}>
          {clans.map((clan) => (
            <Col key={clan.clanId} xs={12} sm={8} md={4} lg={3}>
              <StyledCard
                hoverable
                onClick={() => selectClan(clan.clanId)}
                cover={
                  <img
                    alt={clan.name}
                    src={clan.image}
                    style={{
                      height: "120px",
                      objectFit: "contain",
                      padding: "8px",
                    }}
                  />
                }
              >
                <Card.Meta
                  title={
                    <Typography.Text
                      style={{
                        color: "#fff",
                        fontSize: "14px",
                        display: "block",
                        textAlign: "center",
                        width: "100%",
                      }}
                    >
                      {clan.name}
                    </Typography.Text>
                  }
                  style={{ textAlign: "center" }}
                />
              </StyledCard>
            </Col>
          ))}
        </Row>
      </Modal>

      <Modal
        title="Editar Avatar URL"
        open={uiState.showAvatarEdit}
        onCancel={() =>
          setUiState((prev) => ({ ...prev, showAvatarEdit: false }))
        }
        onOk={() => {
          handleChangeForm({
            target: {
              name: "discordAvatarURL",
              value: editedRegistration.discordAvatarURL,
            },
          });
          setUiState((prev) => ({ ...prev, showAvatarEdit: false }));
        }}
        okText="Guardar"
        cancelText="Cancelar"
        className="dark-theme-modal"
        styles={{
          body: {
            background: "#141414",
            padding: "24px",
            color: "#fff",
          },
          header: {
            background: "#141414",
            borderBottom: "1px solid #303030",
          },
          content: {
            background: "#141414",
            borderRadius: "8px",
            boxShadow: "0 0 8px rgba(0,0,0,0.3)",
          },
        }}
      >
        <Input
          value={editedRegistration.discordAvatarURL || ""}
          onChange={(e) =>
            setEditedRegistration((prev) => ({
              ...prev,
              discordAvatarURL: e.target.value,
            }))
          }
          placeholder="URL del avatar de Discord"
          style={{
            backgroundColor: "#1f1f1f",
            borderColor: "#434343",
            color: "#fff",
          }}
        />
      </Modal>
    </Card>
  );
};

RegistrationsItem.propTypes = {
  registration: PropTypes.shape({
    playerId: PropTypes.string,
    username: PropTypes.string,
    discordUsername: PropTypes.string,
    discordAvatarURL: PropTypes.string,
    oldUserId: PropTypes.string,
    email: PropTypes.string,
    aoe2ProfileId: PropTypes.string,
    tournamentHistory: PropTypes.arrayOf(
      PropTypes.shape({
        tournamentId: PropTypes.string,
        status: PropTypes.string,
        comments: PropTypes.string,
        registerConditions: PropTypes.arrayOf(
          PropTypes.shape({
            name: PropTypes.string,
            value: PropTypes.bool,
          })
        ),
      })
    ),
    clanId: PropTypes.number,
  }).isRequired,
  tournamentId: PropTypes.string.isRequired,
  clans: PropTypes.arrayOf(
    PropTypes.shape({
      clanId: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      image: PropTypes.string.isRequired,
    })
  ).isRequired,
  clansInProgress: PropTypes.bool.isRequired,
  clansError: PropTypes.bool.isRequired,
};

export default RegistrationsItem;
