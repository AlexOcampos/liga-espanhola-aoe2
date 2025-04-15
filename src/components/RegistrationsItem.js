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
import { UserDeleteOutlined, DeleteOutlined } from "@ant-design/icons";
import { useNavContext } from "../context/nav_context";
import {
  PENDING,
  REV_IN_PROGRESS,
  APPROBED,
  REJECTED,
  BANNED,
  api_v3_update_player_admin,
  api_v3_update_player_tournament_status_admin,
} from "../utils/constants";
import {
  TournamentHistory,
  Aoe2InfoPopup,
  Loading,
  ClanSelector,
} from "../components/";
import UserFormFields from "./form/UserFormFields";

const { TextArea } = Input;
const { Text, Title } = Typography;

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

const RegistrationsItem = ({
  registration,
  tournamentId,
  clans,
  clansInProgress,
  clansError,
  tournaments,
  loadingTournaments,
  errorTournaments,
}) => {
  const { accessToken, user } = useNavContext();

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

  // Simple clan state management
  const [selectedClanId, setSelectedClanId] = useState(
    registration.clanId || -1
  );

  // Keep selectedClan info for display
  const selectedClan = useMemo(() => {
    if (!clans || !Array.isArray(clans) || selectedClanId === -1) {
      return { name: "Ninguno", image: "" };
    }
    const clan = clans.find((c) => c.clanId === selectedClanId);
    return clan
      ? {
          name: clan.name || "Sin nombre",
          image: clan.image || "",
        }
      : { name: "Ninguno", image: "" };
  }, [clans, selectedClanId]);

  // Update edited registration when clan changes
  useEffect(() => {
    if (selectedClanId !== (registration.clanId || -1)) {
      setEditedRegistration((prev) => ({
        ...prev,
        clanId: selectedClanId,
      }));
      setSaveState((prev) => ({ ...prev, showButton: true }));
    }
  }, [selectedClanId, registration.clanId]);

  const [editedRegistration, setEditedRegistration] = useState({
    ...registration,
  });

  const [tournamentState, setTournamentState] = useState({
    status: "",
    comments: "",
  });

  const [commentState, setCommentState] = useState({
    newComment: "",
    pendingComment: null,
  });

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
  }, [registration.tournamentHistory, tournamentId]);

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

  const saveRegister = async () => {
    setSaveState((prev) => ({ ...prev, inProgress: true, error: false }));

    try {
      const new_reg_info = { ...editedRegistration, clanId: selectedClanId };
      const tournamentIndex = new_reg_info.tournamentHistory.findIndex(
        (tournament) => tournament.tournamentId === tournamentId
      );

      const currentTournament = new_reg_info.tournamentHistory[tournamentIndex];
      const existingComments = currentTournament.forumComments || [];
      const isDuplicateComment =
        commentState.pendingComment &&
        existingComments.some(
          (comment) => comment.date === commentState.pendingComment.date
        );

      const tournamentInfo = {
        ...currentTournament,
        status: tournamentState.status,
        comments: tournamentState.comments,
        forumComments: [
          ...existingComments,
          ...(commentState.pendingComment && !isDuplicateComment
            ? [commentState.pendingComment]
            : []),
        ],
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
        // Update editedRegistration with the new tournament info
        setEditedRegistration((prev) => {
          const updatedHistory = [...prev.tournamentHistory];
          const tournamentIndex = updatedHistory.findIndex(
            (t) => t.tournamentId === tournamentId
          );
          if (tournamentIndex !== -1) {
            updatedHistory[tournamentIndex] = tournamentInfo;
          }
          return {
            ...prev,
            tournamentHistory: updatedHistory,
          };
        });

        // Show success state temporarily
        setSaveState((prev) => ({
          ...prev,
          inProgress: false,
          error: false,
          done: true,
        }));

        // Reset state after 2 seconds
        setTimeout(() => {
          setSaveState({
            showButton: false,
            inProgress: false,
            done: false,
            error: false,
          });
        }, 2000);

        // Clear pending comment
        setCommentState((prev) => ({
          ...prev,
          pendingComment: null,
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
                  size={{ xs: "100%", sm: "100%" }}
                  style={{
                    cursor: "pointer",
                    width: "100%",
                    height: "auto",
                    maxWidth: "200px",
                    aspectRatio: "1",
                  }}
                  src={editedRegistration.discordAvatarURL}
                  alt={editedRegistration.discordUsername}
                  onClick={() =>
                    setUiState((prev) => ({ ...prev, showAvatarEdit: true }))
                  }
                />
              ) : (
                <Avatar
                  size={{ xs: "100%", sm: "100%" }}
                  icon={<UserDeleteOutlined style={{ fontSize: "64px" }} />}
                  style={{
                    cursor: "pointer",
                    width: "100%",
                    height: "auto",
                    maxWidth: "200px",
                    aspectRatio: "1",
                  }}
                  onClick={() =>
                    setUiState((prev) => ({ ...prev, showAvatarEdit: true }))
                  }
                />
              )}
            </Tooltip>
            <Tooltip
              title={
                selectedClanId !== -1
                  ? "Click para cambiar clan"
                  : "Click para seleccionar clan"
              }
            >
              <Avatar
                size={{ xs: "100%", sm: "100%" }}
                src={selectedClan.image}
                icon={
                  !selectedClan.image && (
                    <UserDeleteOutlined style={{ fontSize: "48px" }} />
                  )
                }
                alt={selectedClan.name}
                onClick={() =>
                  setUiState((prev) => ({ ...prev, showClanSelector: true }))
                }
                style={{
                  cursor: "pointer",
                  marginTop: "16px",
                  width: "100%",
                  height: "auto",
                  maxWidth: "160px",
                  aspectRatio: "1",
                  backgroundColor: !selectedClan.image ? "#1f1f1f" : undefined,
                  border: "1px solid #434343",
                }}
              />
            </Tooltip>
            <Space
              direction="vertical"
              size="middle"
              style={{
                marginTop: "16px",
                width: "100%",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Button
                type="default"
                style={{
                  width: "100%",
                  height: "auto",
                  whiteSpace: "normal",
                  textAlign: "left",
                  padding: "8px 12px",
                }}
                onClick={() => {
                  navigator.clipboard.writeText(editedRegistration.playerId);
                  message.success("ID copiado al portapapeles");
                }}
              >
                Copy user ID
              </Button>
              <Button
                type="default"
                style={{
                  width: "100%",
                  height: "auto",
                  whiteSpace: "normal",
                  textAlign: "left",
                  padding: "8px 12px",
                }}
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

      <Modal
        title={`Seleccionar clan ${
          clans ? `(${clans.length} clanes disponibles)` : ""
        }`}
        open={uiState.showClanSelector}
        onCancel={() => {
          setUiState((prev) => ({ ...prev, showClanSelector: false }));
        }}
        footer={null}
        width={800}
        style={{ top: 20 }}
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
        }}
      >
        <ClanSelector
          isOpen={true}
          onClose={() =>
            setUiState((prev) => ({ ...prev, showClanSelector: false }))
          }
          clans={clans}
          selectedClanId={selectedClanId}
          onSelectClan={setSelectedClanId}
          onSave={() => {
            setUiState((prev) => ({ ...prev, showClanSelector: false }));
            setSaveState((prev) => ({ ...prev, showButton: true }));
          }}
          loading={clansInProgress}
          error={clansError}
        />
      </Modal>

      <Modal
        title="Editar URL del avatar"
        open={uiState.showAvatarEdit}
        onOk={() => {
          if (editedRegistration.discordAvatarURL) {
            setUiState((prev) => ({ ...prev, showAvatarEdit: false }));
            setSaveState((prev) => ({ ...prev, showButton: true }));
          }
        }}
        onCancel={() =>
          setUiState((prev) => ({ ...prev, showAvatarEdit: false }))
        }
        okButtonProps={{ disabled: !editedRegistration.discordAvatarURL }}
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
        }}
      >
        <Input
          placeholder="URL del avatar"
          value={editedRegistration.discordAvatarURL}
          onChange={(e) => {
            setEditedRegistration((prev) => ({
              ...prev,
              discordAvatarURL: e.target.value,
            }));
          }}
          style={{
            backgroundColor: "#1f1f1f",
            borderColor: "#434343",
            color: "#fff",
          }}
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
            Comentarios:
          </Title>
          {tournamentState.status ? (
            <div>
              <div>
                {/* Forum Comments Section - Always visible */}
                <div style={{ marginBottom: "16px" }}>
                  <TextArea
                    placeholder="Escribe un comentario..."
                    value={commentState.newComment}
                    onChange={(e) =>
                      setCommentState((prev) => ({
                        ...prev,
                        newComment: e.target.value,
                      }))
                    }
                    style={{
                      backgroundColor: "#1f1f1f",
                      borderColor: "#434343",
                      color: "#fff",
                      marginBottom: "8px",
                    }}
                    rows={2}
                  />
                  <Button
                    type="primary"
                    onClick={() => {
                      if (!user) {
                        message.error("Debes iniciar sesión para comentar");
                        return;
                      }
                      if (!user?.oldUserId) {
                        message.error(
                          "Error al obtener información del usuario"
                        );
                        return;
                      }
                      if (commentState.newComment.trim()) {
                        setSaveState((prev) => ({ ...prev, showButton: true }));
                        setCommentState((prev) => ({
                          newComment: "",
                          pendingComment: {
                            userId: user.oldUserId,
                            userName: user.username || user.discordUsername,
                            date: new Date().toISOString(),
                            text: prev.newComment.trim(),
                          },
                        }));
                      }
                    }}
                    disabled={!commentState.newComment.trim()}
                    style={{
                      opacity: !commentState.newComment.trim() ? 0.65 : 1,
                      color: "#fff",
                    }}
                  >
                    Comentar
                  </Button>
                </div>

                {/* Previous Comments Display */}
                <div
                  style={{
                    maxHeight: "300px",
                    overflowY: "auto",
                    marginBottom: "16px",
                    backgroundColor: "#1f1f1f",
                    borderRadius: "8px",
                    padding: "16px",
                  }}
                >
                  {[
                    ...(editedRegistration.tournamentHistory.find(
                      (t) => t.tournamentId === tournamentId
                    )?.forumComments || []),
                    ...(commentState.pendingComment
                      ? [{ ...commentState.pendingComment, isPending: true }]
                      : []),
                  ].map((comment, index) => (
                    <div
                      key={index}
                      style={{
                        marginBottom: "12px",
                        padding: "8px",
                        backgroundColor: comment.isPending
                          ? "#1a365d"
                          : "#141414",
                        borderRadius: "6px",
                        border: comment.isPending
                          ? "1px solid #4299e1"
                          : "none",
                      }}
                    >
                      <Button
                        type="link"
                        danger
                        size="small"
                        icon={<DeleteOutlined />}
                        style={{ float: "right" }}
                        onClick={() => {
                          // Get current tournament history
                          const currentHistory = [
                            ...editedRegistration.tournamentHistory,
                          ];
                          const tournamentIndex = currentHistory.findIndex(
                            (t) => t.tournamentId === tournamentId
                          );

                          if (tournamentIndex === -1) return;

                          // Ensure forumComments exists and filter
                          const currentTournament =
                            currentHistory[tournamentIndex];
                          currentTournament.forumComments = (
                            currentTournament.forumComments || []
                          ).filter((_, i) => i !== index);

                          setEditedRegistration((prev) => ({
                            ...prev,
                            tournamentHistory: currentHistory,
                          }));
                          setSaveState((prev) => ({
                            ...prev,
                            showButton: true,
                          }));
                          message.success("Comentario eliminado");
                        }}
                      >
                        Eliminar
                      </Button>
                      <div
                        style={{
                          marginBottom: "4px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <div>
                          <Text strong style={{ color: "#1890ff" }}>
                            {comment.userName}
                          </Text>
                          {comment.isPending && (
                            <Text
                              style={{
                                color: "#4299e1",
                                marginLeft: "8px",
                                fontSize: "12px",
                              }}
                            >
                              (Pendiente de guardar)
                            </Text>
                          )}
                        </div>
                        <Text style={{ color: "#8c8c8c", fontSize: "12px" }}>
                          {new Date(comment.date).toLocaleString()}
                        </Text>
                      </div>
                      <Text style={{ color: "#fff" }}>{comment.text}</Text>
                    </div>
                  ))}
                </div>

                {/* Admin Comments - Only visible when they exist */}
                {tournamentState.comments && (
                  <TextArea
                    placeholder="Comentarios del administrador"
                    value={tournamentState.comments}
                    onChange={(e) => handleCommentChange(e)}
                    style={{
                      height: 100,
                      backgroundColor: "#1f1f1f",
                      borderColor: "#434343",
                      color: "#fff",
                    }}
                  />
                )}
              </div>
            </div>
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
  tournaments: PropTypes.array.isRequired,
  loadingTournaments: PropTypes.bool.isRequired,
  errorTournaments: PropTypes.bool.isRequired,
};

export default RegistrationsItem;
