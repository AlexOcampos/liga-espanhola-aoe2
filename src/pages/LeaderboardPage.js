import React, { useEffect, useState, useMemo, useRef, useCallback } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import axios from "axios";
import { api_v3_leaderboard, api_v3_list_of_clans, comunidades } from "../utils/constants";
import { Loading } from "../components";

const SORT_FIELDS = [
  { key: "avgElo", label: "Elo medio" },
  { key: "currentElo", label: "Elo actual" },
  { key: "maxElo", label: "Elo máx" },
];

const LeaderboardPage = () => {
  const [entries, setEntries] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [sortField, setSortField] = useState("avgElo");
  const [sortDir, setSortDir] = useState("desc");

  const [clans, setClans] = useState([]);
  const [selectedClanId, setSelectedClanId] = useState(null);
  const [selectedComunidadId, setSelectedComunidadId] = useState(null);
  const [openPopover, setOpenPopover] = useState(null);

  const popoverRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setOpenPopover(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      setLoading(true);
      setError(false);
      try {
        const [lbRes, clansRes] = await Promise.all([
          axios.get(api_v3_leaderboard()),
          axios.get(api_v3_list_of_clans()),
        ]);
        if (!cancelled) {
          const lbData = lbRes.data || {};
          setEntries(lbData.items || []);
          setMeta(lbData.meta || null);

          if (clansRes.status === 200) {
            const filtered = clansRes.data.filter(
              (c) => c.name !== "<No tengo clan>" && c.name !== "Otro clan"
            );
            const sorted = filtered.sort((a, b) =>
              a.name.localeCompare(b.name)
            );
            setClans(sorted);
          }
        }
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchData();
    return () => { cancelled = true; };
  }, []);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const togglePopover = useCallback((name) => {
    setOpenPopover((prev) => (prev === name ? null : name));
  }, []);

  const handleClanClick = (clanId) => {
    setSelectedClanId((prev) => (prev === clanId ? null : clanId));
    setOpenPopover(null);
  };

  const handleComunidadClick = (comunidadId) => {
    setSelectedComunidadId((prev) => (prev === comunidadId ? null : comunidadId));
    setOpenPopover(null);
  };

  const handleClear = () => {
    setSelectedClanId(null);
    setSelectedComunidadId(null);
  };

  const sortedEntries = useMemo(() => {
    const sorted = [...entries].sort((a, b) => {
      const va = a[sortField] ?? -1;
      const vb = b[sortField] ?? -1;
      return sortDir === "desc" ? vb - va : va - vb;
    });
    return sorted;
  }, [entries, sortField, sortDir]);

  const filteredEntries = useMemo(() => {
    return sortedEntries.filter((e) => {
      const matchClan = !selectedClanId || e.clanId === selectedClanId;
      const matchComunidad = !selectedComunidadId || e.comunidadAutonoma === selectedComunidadId;
      return matchClan && matchComunidad;
    });
  }, [sortedEntries, selectedClanId, selectedComunidadId]);

  const selectedClan = selectedClanId
    ? clans.find((c) => c.clanId === selectedClanId)
    : null;

  const selectedComunidad = selectedComunidadId
    ? comunidades.find((c) => c.id === selectedComunidadId)
    : null;

  if (loading) {
    return (
      <Canvas>
        <Loading />
      </Canvas>
    );
  }

  if (error) {
    return (
      <Canvas>
        <EmptyState>Ha ocurrido un error cargando el ranking.</EmptyState>
      </Canvas>
    );
  }

  if (entries.length === 0) {
    return (
      <Canvas>
        <EmptyState>No hay jugadores con datos de elo disponibles.</EmptyState>
      </Canvas>
    );
  }

  const hasFilters = selectedClanId || selectedComunidadId;

  return (
    <Canvas>
      <Content>
        <PageTitle>RANKING</PageTitle>
        {meta && (
          <MetaBar>
            <MetaText>
              {meta.lastSyncedAt
                ? `Última actualización: ${meta.lastSyncedAt}`
                : "Sin datos sincronizados"}
            </MetaText>
            <MetaText>
              {meta.playersWithData ?? 0} jugadores con datos
              {meta.playersWithoutData > 0 &&
                ` · ${meta.playersWithoutData} sin datos`}
            </MetaText>
          </MetaBar>
        )}

        <FilterBar ref={popoverRef}>
          <PopoverAnchor>
            <ChipBtn
              $active={selectedClanId}
              onClick={() => togglePopover("clan")}
            >
              {selectedClan ? (
                <>
                  <ChipIcon src={selectedClan.image} alt="" />
                  {selectedClan.name}
                </>
              ) : (
                "CLAN"
              )}
              <ChipArrow>▼</ChipArrow>
            </ChipBtn>
            {openPopover === "clan" && (
              <Popover>
                <PopoverGrid>
                  {clans.map((clan) => (
                    <PopoverItem
                      key={clan.clanId}
                      $selected={selectedClanId === clan.clanId}
                      onClick={() => handleClanClick(clan.clanId)}
                    >
                      <PopoverIcon src={clan.image} alt={clan.name} />
                      <PopoverName>{clan.name}</PopoverName>
                    </PopoverItem>
                  ))}
                </PopoverGrid>
              </Popover>
            )}
          </PopoverAnchor>

          <PopoverAnchor>
            <ChipBtn
              $active={selectedComunidadId}
              onClick={() => togglePopover("comunidad")}
            >
              {selectedComunidad ? (
                <>
                  <ChipIcon src={selectedComunidad.flagUrl} alt="" />
                  {selectedComunidad.name}
                </>
              ) : (
                "COMUNIDAD"
              )}
              <ChipArrow>▼</ChipArrow>
            </ChipBtn>
            {openPopover === "comunidad" && (
              <Popover>
                <PopoverGrid>
                  {comunidades.map((com) => (
                    <PopoverItem
                      key={com.id}
                      $selected={selectedComunidadId === com.id}
                      onClick={() => handleComunidadClick(com.id)}
                    >
                      <PopoverIcon src={com.flagUrl} alt={com.name} />
                      <PopoverName>{com.name}</PopoverName>
                    </PopoverItem>
                  ))}
                </PopoverGrid>
              </Popover>
            )}
          </PopoverAnchor>

          {hasFilters && (
            <ClearBtn onClick={handleClear}>LIMPIAR</ClearBtn>
          )}
        </FilterBar>

        <Disclaimer>
          El ranking se ordena por <strong>Elo medio</strong> por defecto.
          El Elo medio se calcula como la media de los últimos 50 partidas 1v1
          sumado al Elo máximo, dividido entre 2.
          Puedes cambiar el orden pinchando en las columnas.
          Los jugadores sin datos aparecen al final.
        </Disclaimer>
        <TableWrapper>
          <Table>
            <thead>
              <tr>
                <Th>#</Th>
                <Th>Jugador</Th>
                {SORT_FIELDS.map(({ key, label }) => (
                  <Th key={key} clickable onClick={() => handleSort(key)}>
                    {label}
                    {sortField === key && (
                      <SortArrow>{sortDir === "desc" ? " ▼" : " ▲"}</SortArrow>
                    )}
                  </Th>
                ))}
                <Th>Últimas 10</Th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.map((entry, i) => (
                <tr key={entry.playerId}>
                  <Td>{i + 1}</Td>
                  <Td>
                    <PlayerLink to={`/player/${entry.playerId}`}>
                      <Avatar
                        src={
                          entry.discordAvatarURL ||
                          "https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/default-avatar.png"
                        }
                        alt={entry.username}
                      />
                      <Username>{entry.username}</Username>
                    </PlayerLink>
                  </Td>
                  <Td>
                    <EloValue>{entry.avgElo ?? "—"}</EloValue>
                  </Td>
                  <Td>{entry.currentElo ?? "—"}</Td>
                  <Td>{entry.maxElo ?? "—"}</Td>
                  <Td>
                    <Last10Row>
                      {entry.last10 && entry.last10.length > 0
                        ? entry.last10.map((r, j) => (
                            <ResultDot
                              key={j}
                              result={r.result}
                              title={`${r.result === "win" ? "Victoria" : r.result === "loss" ? "Derrota" : "Sin dato"} (${r.elo})`}
                            />
                          ))
                        : "—"}
                    </Last10Row>
                  </Td>
                </tr>
              ))}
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
  max-width: 900px;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const MetaBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const MetaText = styled.span`
  font-family: var(--v-font-mono);
  font-size: 11px;
  color: var(--v-fg-muted);
`;

const Disclaimer = styled.p`
  font-family: var(--v-font-body);
  font-size: 12px;
  color: var(--v-fg-muted);
  line-height: 1.5;
  margin: 0;
  padding: 0.75rem 1rem;
  background: var(--v-surface);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
`;

const PageTitle = styled.h1`
  font-family: var(--v-font-mono);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: var(--v-fg-muted);
  margin: 0;
`;

const FilterBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

const PopoverAnchor = styled.div`
  position: relative;
`;

const ChipBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.75rem;
  background: var(--v-surface);
  border: 1px solid
    ${({ $active }) =>
      $active ? "var(--v-mint)" : "rgba(255, 255, 255, 0.08)"};
  border-radius: 20px;
  color: var(--v-fg);
  font-family: var(--v-font-mono);
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
  white-space: nowrap;

  &:hover {
    border-color: var(--v-mint);
    background: rgba(60, 255, 208, 0.04);
  }
`;

const ChipIcon = styled.img`
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
`;

const ChipArrow = styled.span`
  font-size: 8px;
  color: var(--v-fg-muted);
  margin-left: 0.15rem;
`;

const Popover = styled.div`
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 100;
  background: var(--v-surface);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 0.75rem;
  min-width: 360px;
  max-width: 500px;
  max-height: 380px;
  overflow-y: auto;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
`;

const PopoverGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
  gap: 0.5rem;
`;

const PopoverItem = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  padding: 0.75rem 0.4rem;
  border: 1px solid
    ${({ $selected }) =>
      $selected ? "var(--v-mint)" : "transparent"};
  border-radius: 12px;
  background: ${({ $selected }) =>
    $selected ? "rgba(60, 255, 208, 0.06)" : "transparent"};
  cursor: pointer;
  color: var(--v-fg);
  transition: border-color 0.15s ease, background 0.15s ease;

  &:hover {
    border-color: var(--v-mint);
    background: rgba(60, 255, 208, 0.04);
  }
`;

const PopoverIcon = styled.img`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
`;

const PopoverName = styled.span`
  font-family: var(--v-font-mono);
  font-size: 9px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  color: inherit;
  text-align: center;
  line-height: 1.2;
  word-break: break-word;
`;

const ClearBtn = styled.button`
  background: none;
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: var(--v-fg-muted);
  font-family: var(--v-font-mono);
  font-size: 9px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 0.4rem 0.75rem;
  border-radius: 20px;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;

  &:hover {
    border-color: var(--v-mint);
    color: var(--v-mint);
  }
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
  cursor: ${(p) => (p.clickable ? "pointer" : "default")};
  user-select: none;
  transition: color 0.15s ease;

  &:hover {
    color: ${(p) => (p.clickable ? "var(--v-mint)" : "var(--v-fg-muted)")};
  }
`;

const Td = styled.td`
  padding: 0.65rem 1rem;
  font-size: 14px;
  color: var(--v-fg);
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
  white-space: nowrap;
`;

const PlayerLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  color: inherit;
  transition: color 0.15s ease;

  &:hover {
    color: var(--v-mint);
  }
`;

const Avatar = styled.img`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
  background: rgba(255, 255, 255, 0.04);
`;

const Username = styled.span`
  font-weight: 500;
`;

const EloValue = styled.span`
  font-weight: 600;
  color: var(--v-mint);
`;

const SortArrow = styled.span`
  font-size: 9px;
`;

const Last10Row = styled.div`
  display: flex;
  gap: 3px;
  align-items: center;
`;

const ResultDot = styled.span`
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: 3px;
  background: ${(p) =>
    p.result === "win"
      ? "var(--v-mint)"
      : p.result === "loss"
        ? "#ff4d6a"
        : "rgba(255,255,255,0.08)"};
`;

const EmptyState = styled.p`
  font-family: var(--v-font-body);
  font-size: 14px;
  color: var(--v-fg-muted);
  text-align: center;
  padding: 4rem 1rem;
`;

export default LeaderboardPage;
