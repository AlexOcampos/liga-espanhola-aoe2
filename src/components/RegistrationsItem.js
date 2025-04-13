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
import { FaUserSlash, FaHourglass } from "react-icons/fa";
import {
  Card,
  Row,
  Col,
  Button,
  Input,
  Space,
  Typography,
  Badge,
  Avatar,
  Tooltip,
  Modal,
  Spin,
  message,
} from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  StopOutlined,
  SearchOutlined,
  UserDeleteOutlined,
  LoadingOutlined,
  SaveOutlined,
} from "@ant-design/icons";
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

// Ant Design Status Badge Colors
const getStatusBadgeProps = (status) => {
  const statusProps = {
    [PENDING]: {
      status: "warning",
      text: "Pendiente revisar",
      icon: <LoadingOutlined />,
    },
    [REV_IN_PROGRESS]: {
      status: "processing",
      text: "Revisión en curso",
      icon: <SearchOutlined />,
    },
    [APPROBED]: {
      status: "success",
      text: "Aceptado",
      icon: <CheckCircleOutlined />,
    },
    [REJECTED]: {
      status: "error",
      text: "Rechazado",
      icon: <CloseCircleOutlined />,
    },
    [BANNED]: { status: "error", text: "Baneado", icon: <StopOutlined /> },
  };
  return statusProps[status] || {};
};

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

const CONDITIONS = [
  { name: "cond_50games", label: "+50 games" },
  {
    name: "cond_10games_lastmonth",
    label: "10 games mes",
  },
  {
    name: "cond_3months",
    label: "+3 meses antigüedad",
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

  // Get registration conditions
  const conditions = useMemo(() => {
    const currentTournament = editedRegistration.tournamentHistory.find(
      (t) => t.tournamentId === tournamentId
    );

    const currentConditions = currentTournament?.registerConditions || [];

    const conditionsMap = CONDITIONS.reduce((acc, condition) => {
      const existingCondition = currentConditions.find(
        (c) => c.name === condition.name
      );
      acc[condition.name] = existingCondition ? existingCondition.value : false;
      return acc;
    }, {});

    return conditionsMap;
  }, [editedRegistration, tournamentId]);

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
      <Row gutter={[16, 16]}>
        <Col span={12}>
          <Text style={{ color: "#fff" }}>
            Id: {editedRegistration.playerId}
          </Text>
        </Col>
        <Col span={12}>
          <Text style={{ color: "#fff" }}>
            Discord: {editedRegistration.discordUsername}
          </Text>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: "16px" }}>
        <Col xs={24} sm={6}>
          <Space direction="vertical" align="center" style={{ width: "100%" }}>
            {editedRegistration.discordAvatarURL ? (
              <Avatar
                size={100}
                src={editedRegistration.discordAvatarURL}
                alt={editedRegistration.discordUsername}
                style={{ cursor: "pointer" }}
              />
            ) : (
              <Avatar size={100} icon={<UserDeleteOutlined />} />
            )}
            {clanState.image && (
              <Tooltip title="Click para cambiar clan">
                <Avatar
                  size={80}
                  src={clanState.image}
                  alt={clanState.name}
                  onClick={() =>
                    setUiState((prev) => ({ ...prev, showClanSelector: true }))
                  }
                  style={{ cursor: "pointer" }}
                />
              </Tooltip>
            )}
          </Space>
        </Col>
        <Col xs={24} sm={12}>
          <UserFormFields
            editedRegistration={editedRegistration}
            onInputChange={handleChangeForm}
            AOE2_RESOURCES={AOE2_RESOURCES}
          />
        </Col>
        <Col xs={24} sm={6}>
          {tournamentState.status && (
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              <Space wrap>
                {CONDITIONS.map((condition) => (
                  <Button
                    key={condition.name}
                    type={conditions[condition.name] ? "primary" : "default"}
                    onClick={() => handleRegChange(condition.name)}
                  >
                    {condition.label}
                  </Button>
                ))}
              </Space>
              <Button
                onClick={() =>
                  setUiState((prev) => ({ ...prev, openPopup: true }))
                }
                style={{
                  background: "#722ed1",
                  borderColor: "#722ed1",
                  color: "#fff",
                }}
                icon={<SearchOutlined />}
              >
                Ver info AoE2
              </Button>
            </Space>
          )}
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
              },
              mask: {
                backgroundColor: "rgba(0, 0, 0, 0.85)",
              },
              content: {
                background: "#141414",
                borderRadius: "8px",
              },
            }}
            popupClassName="dark-theme-modal"
            wrapClassName="dark-modal-wrapper"
            mask={true}
            closeIcon={<CloseCircleOutlined style={{ color: "#fff" }} />}
            open={uiState.openPopup}
            onCancel={() =>
              setUiState((prev) => ({ ...prev, openPopup: false }))
            }
            footer={null}
          >
            <Aoe2InfoPopup
              setOpenPopup={(open) =>
                setUiState((prev) => ({ ...prev, openPopup: open }))
              }
              user={editedRegistration}
            />
          </Modal>
        </Col>
      </Row>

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
            <Badge
              count={<UserDeleteOutlined style={{ color: "#f5222d" }} />}
              offset={[0, 0]}
              style={{
                backgroundColor: !tournamentState.status
                  ? "#1890ff"
                  : "transparent",
              }}
            >
              <Avatar
                style={{ backgroundColor: "#f5222d" }}
                icon={<UserDeleteOutlined />}
              />
            </Badge>
            {Object.entries(REGISTRATION_STATUS_ICONS).map(
              ([status, { Icon, title }]) => {
                const badgeProps = getStatusBadgeProps(status);
                return (
                  <Badge
                    key={status}
                    count={badgeProps.icon}
                    offset={[0, 0]}
                    style={{
                      backgroundColor:
                        tournamentState.status === status
                          ? "#1890ff"
                          : "transparent",
                    }}
                  >
                    <Button
                      type={
                        tournamentState.status === status
                          ? "primary"
                          : "default"
                      }
                      onClick={() => handleRegStatusChange(status)}
                      disabled={!tournamentState.status}
                      icon={<Icon />}
                    />
                  </Badge>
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
          },
          mask: {
            backgroundColor: "rgba(0, 0, 0, 0.85)",
          },
          content: {
            background: "#141414",
            borderRadius: "8px",
          },
        }}
        popupClassName="dark-theme-modal"
        wrapClassName="dark-modal-wrapper"
        mask={true}
        closeIcon={<CloseCircleOutlined style={{ color: "#fff" }} />}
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
