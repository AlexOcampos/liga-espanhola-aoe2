import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import styled from "styled-components";
import { Link, useParams } from "react-router-dom";
import { Tooltip } from "antd";
import Loading from "../components/Loading";
import {
  PENDING,
  REV_IN_PROGRESS,
  APPROBED,
  comunidades,
  api_v3_list_of_clans,
  api_v3_list_of_players_by_playerIds,
  api_v3_list_of_players_by_tournamentId,
} from "../utils/constants";

const DEFAULT_AVATAR_URL =
  "https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/default-avatar.png";

const getInitialAvatar = (name) => {
  const initial = (name || "?")[0].toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28">
    <rect width="28" height="28" rx="14" fill="#3a3a4a"/>
    <text x="14" y="14" text-anchor="middle" dominant-baseline="central" fill="rgba(255,255,255,0.6)" font-family="sans-serif" font-size="14" font-weight="600">${initial}</text>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

// The registration status comes from the tournament's own list (TournamentPlayer).
// The copy in the player's tournamentHistory is only a fallback: it can be missing,
// and a single missing entry used to break the whole page.
const statusOf = (player, statusById, tournamentId) =>
  statusById[player.playerId] ??
  player.tournamentHistory?.find((th) => th.tournamentId === tournamentId)
    ?.status;

const getStatusLabel = (status) => {
  if (status === PENDING) return "Pendiente";
  if (status === REV_IN_PROGRESS) return "En revisión";
  if (status === APPROBED) return "Aceptado";
  return "";
};

const buildClanMap = (clansData) => {
  if (!Array.isArray(clansData)) return {};
  const map = {};
  for (const clan of clansData) {
    if (
      !clan ||
      !clan.clanId ||
      clan.name === "<No tengo clan>" ||
      clan.name === "Otro clan"
    ) {
      continue;
    }
    map[clan.clanId] = { name: clan.name, image: clan.image };
  }
  return map;
};

const RegistersListPage = () => {
  const { tournamentId } = useParams();

  const [regInProgress, setRegInProgress] = useState(true);
  const [regError, setRegError] = useState(false);
  const [registrations, setRegistrations] = useState([]);
  const [statusById, setStatusById] = useState({});
  const [clanMap, setClanMap] = useState({});
  const [registrationsNum, setRegistrationsNum] = useState(0);
  const [registrationsAcceptedNum, setRegistrationsAcceptedNum] = useState(0);
  const [sortField, setSortField] = useState("aoe2AvgElo");
  const [sortDir, setSortDir] = useState("desc");

  useEffect(() => {
    let cancelled = false;
    const fetchPlayers = async () => {
      setRegInProgress(true);
      setRegError(false);
      try {
        const [{ data: playersData }, clansRes] = await Promise.all([
          axios.get(api_v3_list_of_players_by_tournamentId(tournamentId)),
          axios.get(api_v3_list_of_clans()).catch(() => null),
        ]);

        const nextClanMap = buildClanMap(clansRes?.data);
        const player_list = playersData.filter((player) =>
          [PENDING, REV_IN_PROGRESS, APPROBED].includes(player.status)
        );

        if (player_list.length === 0) {
          if (!cancelled) {
            setClanMap(nextClanMap);
            setStatusById({});
            setRegistrations([]);
            setRegistrationsNum(0);
            setRegistrationsAcceptedNum(0);
            setRegInProgress(false);
          }
          return;
        }

        const statuses = Object.fromEntries(
          player_list.map((player) => [player.playerId, player.status])
        );

        const playerIds = player_list
          .map((player) => player.playerId)
          .join(",");

        const { data: playersDetails } = await axios.get(
          api_v3_list_of_players_by_playerIds(playerIds)
        );

        if (!cancelled) {
          setClanMap(nextClanMap);
          setStatusById(statuses);
          setRegistrations(playersDetails);
          setRegistrationsNum(playersDetails.length);
          setRegistrationsAcceptedNum(
            playersDetails.filter(
              (player) => statusOf(player, statuses, tournamentId) !== APPROBED
            ).length
          );
          setRegInProgress(false);
        }
      } catch (error) {
        console.error("Error fetching players:", error);
        if (!cancelled) {
          setRegInProgress(false);
          setRegError(true);
        }
      }
    };

    fetchPlayers();
    return () => {
      cancelled = true;
    };
  }, [tournamentId]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const sortedRegistrations = useMemo(() => {
    return registrations
      .filter((registration) => registration.reg_status !== 3)
      .sort((a, b) => {
        const va = a[sortField];
        const vb = b[sortField];
        const aMissing = va === null || va === undefined;
        const bMissing = vb === null || vb === undefined;
        if (aMissing && bMissing) return 0;
        if (aMissing) return 1;
        if (bMissing) return -1;
        return sortDir === "desc" ? vb - va : va - vb;
      });
  }, [registrations, sortField, sortDir]);

  if (regInProgress) {
    return (
      <Canvas>
        <Loading />
      </Canvas>
    );
  }

  if (regError) {
    return (
      <Canvas>
        <EmptyState>Ha ocurrido un error cargando los inscritos</EmptyState>
      </Canvas>
    );
  }

  return (
    <Canvas>
      <Content>
        <PageTitle>INSCRITOS</PageTitle>

        <SummaryCard>
          <SummaryCount>Ya somos {registrationsNum} inscritos!!</SummaryCount>
          <SummaryNote>
            (este número puede variar ya que aún quedan{" "}
            {registrationsAcceptedNum} inscripciones en proceso de revisión).
          </SummaryNote>
          <SummaryNote>
            Los administradores iremos revisando las inscripciones pendientes.
            Podrás ver el estado de tu inscripción siempre actualizado aquí.
          </SummaryNote>
        </SummaryCard>

        <TableWrapper>
          <Table>
            <thead>
              <tr>
                <Th>
                  <Tooltip title="Posición según el orden actual">#</Tooltip>
                </Th>
                <Th>
                  <Tooltip title="Nombre, clan y comunidad autónoma del jugador">
                    Jugador
                  </Tooltip>
                </Th>
                <Th $clickable onClick={() => handleSort("aoe2AvgElo")}>
                  <Tooltip title="Media de los últimos 50 1v1 y Elo máximo, dividido entre 2">
                    Rating
                    {sortField === "aoe2AvgElo" && (
                      <SortArrow>{sortDir === "desc" ? " ▼" : " ▲"}</SortArrow>
                    )}
                  </Tooltip>
                </Th>
                <Th $clickable onClick={() => handleSort("aoe2CurrentElo")}>
                  <Tooltip title="Elo actual en 1v1">
                    Elo actual
                    {sortField === "aoe2CurrentElo" && (
                      <SortArrow>{sortDir === "desc" ? " ▼" : " ▲"}</SortArrow>
                    )}
                  </Tooltip>
                </Th>
                <Th $clickable onClick={() => handleSort("aoe2MaxElo")}>
                  <Tooltip title="Elo máximo histórico alcanzado">
                    Elo máximo
                    {sortField === "aoe2MaxElo" && (
                      <SortArrow>{sortDir === "desc" ? " ▼" : " ▲"}</SortArrow>
                    )}
                  </Tooltip>
                </Th>
                <Th>Estado</Th>
              </tr>
            </thead>
            <tbody>
              {sortedRegistrations.map((registration, i) => {
                const comunidad = comunidades.find(
                  (c) => c.id === registration.comunidadAutonoma
                );
                const clan = registration.clanId
                  ? clanMap[registration.clanId]
                  : null;
                const regStatus = statusOf(
                  registration,
                  statusById,
                  tournamentId
                );
                const statusLabel = getStatusLabel(regStatus);

                return (
                  <tr key={`registration-${registration.playerId}`}>
                    <Td>
                      <RankNum>{i + 1}</RankNum>
                    </Td>
                    <Td>
                      <PlayerCell>
                        <Avatar
                          src={
                            registration.discordAvatarURL || DEFAULT_AVATAR_URL
                          }
                          alt={registration.username}
                          onError={(e) => {
                            if (!e.target.dataset.fallback) {
                              e.target.dataset.fallback = "1";
                              e.target.src = getInitialAvatar(
                                registration.username
                              );
                            }
                          }}
                        />
                        <PlayerInfo>
                          <PlayerLink to={`/player/${registration.playerId}`}>
                            <Username>{registration.username}</Username>
                          </PlayerLink>
                          <SubInfoRow>
                            {comunidad && (
                              <>
                                <SubFlag
                                  src={comunidad.flagUrl}
                                  alt={comunidad.name}
                                />
                                <SubText>{comunidad.name}</SubText>
                              </>
                            )}
                            {clan && (
                              <>
                                {comunidad && <SubSep>|</SubSep>}
                                {clan.image && (
                                  <SubClanLogo
                                    src={clan.image}
                                    alt={clan.name}
                                  />
                                )}
                                <SubText>{clan.name}</SubText>
                              </>
                            )}
                          </SubInfoRow>
                        </PlayerInfo>
                      </PlayerCell>
                    </Td>
                    <Td>
                      <EloValue>{registration.aoe2AvgElo ?? "—"}</EloValue>
                    </Td>
                    <Td>
                      <EloCurrent>
                        {registration.aoe2CurrentElo ?? "—"}
                      </EloCurrent>
                    </Td>
                    <Td>
                      <EloMaxCell>
                        {registration.aoe2MaxElo ?? "—"}
                      </EloMaxCell>
                    </Td>
                    <Td>
                      {statusLabel && (
                        <StatusPill $status={regStatus}>
                          {statusLabel}
                        </StatusPill>
                      )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </TableWrapper>
      </Content>
    </Canvas>
  );
};

const Canvas = styled.div`
  background: var(--v-canvas);
  min-height: 100vh;
  display: flex;
  justify-content: center;
  padding: 4rem 1.5rem;
`;

const Content = styled.div`
  width: 100%;
  max-width: 1200px;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const PageTitle = styled.h1`
  font-family: var(--v-font-mono);
  font-size: 30px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 3px;
  background: linear-gradient(135deg, var(--v-mint), #7c5cfc);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
  line-height: 1.2;
`;

const SummaryCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 0.9rem 1.15rem;
  background: var(--v-surface);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
`;

const SummaryCount = styled.h4`
  font-family: var(--v-font-mono);
  font-size: 14px;
  font-weight: 700;
  color: var(--v-mint);
  margin: 0;
`;

const SummaryNote = styled.p`
  font-family: var(--v-font-body);
  font-size: 12px;
  color: var(--v-fg-muted);
  line-height: 1.5;
  margin: 0;
`;

const TableWrapper = styled.div`
  background: var(--v-surface);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 20px;
  padding: 0.5rem;
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-family: var(--v-font-body);
`;

const Th = styled.th`
  text-align: left;
  padding: 0.75rem 1rem;
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--v-fg-muted);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  white-space: nowrap;
  cursor: ${(p) => (p.$clickable ? "pointer" : "default")};
  user-select: none;
  transition: color 0.15s ease;

  &:hover {
    color: ${(p) => (p.$clickable ? "var(--v-mint)" : "var(--v-fg-muted)")};
  }
`;

const Td = styled.td`
  padding: 0.65rem 1rem;
  font-size: 14px;
  color: var(--v-fg);
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
  white-space: nowrap;
`;

const RankNum = styled.span`
  font-weight: 600;
`;

const PlayerCell = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const Avatar = styled.img`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
  background: rgba(255, 255, 255, 0.04);
  flex-shrink: 0;
`;

const PlayerInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const PlayerLink = styled(Link)`
  text-decoration: none;
  color: inherit;
  transition: color 0.15s ease;

  &:hover {
    color: var(--v-mint);
  }
`;

const Username = styled.span`
  font-weight: 500;
`;

const SubInfoRow = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 9px;
  color: var(--v-fg-muted);
  font-family: var(--v-font-mono);
  line-height: 1;
`;

const SubFlag = styled.img`
  width: 12px;
  height: 12px;
  border-radius: 2px;
  object-fit: cover;
  flex-shrink: 0;
`;

const SubClanLogo = styled.img`
  width: 14px;
  height: 14px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
`;

const SubText = styled.span`
  white-space: nowrap;
`;

const SubSep = styled.span`
  color: rgba(255, 255, 255, 0.15);
`;

const EloValue = styled.span`
  font-weight: 600;
  color: var(--v-mint);
`;

const EloCurrent = styled.span`
  font-weight: 600;
  font-size: 14px;
`;

const EloMaxCell = styled.span`
  font-size: 13px;
  color: var(--v-fg-muted);
`;

const SortArrow = styled.span`
  font-size: 9px;
`;

const StatusPill = styled.span`
  display: inline-block;
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  padding: 0.25rem 0.65rem;
  border-radius: 12px;
  color: ${({ $status }) =>
    $status === APPROBED
      ? "var(--v-mint)"
      : $status === REV_IN_PROGRESS
        ? "#f5a623"
        : "#ff4d6a"};
  background: ${({ $status }) =>
    $status === APPROBED
      ? "rgba(60, 255, 208, 0.12)"
      : $status === REV_IN_PROGRESS
        ? "rgba(245, 166, 35, 0.12)"
        : "rgba(255, 77, 106, 0.12)"};
  border: 1px solid
    ${({ $status }) =>
      $status === APPROBED
        ? "rgba(60, 255, 208, 0.35)"
        : $status === REV_IN_PROGRESS
          ? "rgba(245, 166, 35, 0.35)"
          : "rgba(255, 77, 106, 0.35)"};
`;

const EmptyState = styled.p`
  font-family: var(--v-font-body);
  font-size: 14px;
  color: var(--v-fg-muted);
  text-align: center;
  padding: 4rem 1rem;
`;

export default RegistersListPage;
