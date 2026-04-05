import React, { useEffect, useState, useCallback, useRef } from "react";
import styled from "styled-components";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { useNavContext } from "../context/nav_context";
import { Loading } from "../components";
import { TfiAngleLeft } from "react-icons/tfi";
import { FiAward, FiSave, FiArrowUp, FiArrowDown, FiSearch, FiX, FiChevronDown } from "react-icons/fi";
import {
  api_v3_get_tournament_by_id,
  api_v3_list_of_players_admin,
  api_v1_get_hall_of_fame,
  api_v1_save_hall_of_fame,
  api_v3_list_of_tournaments,
  api_v3_get_classification,
} from "../utils/constants";

/* ─────────────────────────── helpers ─────────────────────────── */

const initDivisionState = (divisions) =>
  divisions.map((div) => ({
    division_name: div.name,
    divisionId: div.divisionId,
    champion_id: "",
    promotions: [],
    relegations: [],
  }));

/* ─────────────── Searchable Champion Combobox ─────────────────── */

const ChampionCombobox = ({ players, value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const selected = players.find((p) => p.playerId === value);

  // Close on outside click
  useEffect(() => {
    const handle = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  const filtered =
    search.trim() === ""
      ? players
      : players.filter((p) =>
          p.username.toLowerCase().includes(search.toLowerCase())
        );

  const handleSelect = (playerId) => {
    onChange(playerId);
    setOpen(false);
    setSearch("");
  };

  const handleOpen = () => {
    setOpen(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  return (
    <ComboboxWrapper ref={wrapperRef}>
      <ComboboxTrigger onClick={handleOpen} $hasValue={!!value}>
        <span>{selected ? selected.username : "— Ninguno —"}</span>
        <FiChevronDown
          style={{
            transition: "transform 0.2s",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
          }}
        />
      </ComboboxTrigger>

      {value && (
        <ClearBtn
          title="Quitar campeón"
          onClick={(e) => {
            e.stopPropagation();
            handleSelect("");
          }}
        >
          <FiX size={13} />
        </ClearBtn>
      )}

      {open && (
        <ComboboxDropdown>
          <ComboboxSearch>
            <FiSearch size={13} />
            <input
              ref={inputRef}
              placeholder="Buscar jugador..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </ComboboxSearch>
          <ComboboxList>
            <ComboboxOption
              $selected={value === ""}
              onClick={() => handleSelect("")}
            >
              — Ninguno —
            </ComboboxOption>
            {filtered.length === 0 && (
              <NoResults>Sin resultados</NoResults>
            )}
            {filtered.map((p) => (
              <ComboboxOption
                key={p.playerId}
                $selected={p.playerId === value}
                onClick={() => handleSelect(p.playerId)}
              >
                {p.username}
              </ComboboxOption>
            ))}
          </ComboboxList>
        </ComboboxDropdown>
      )}
    </ComboboxWrapper>
  );
};

/* ─────────────── Multi-Select Combobox ───────────────────────── */

const MultiSelectCombobox = ({ players, selected, onToggle, color }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handle = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  const filtered =
    search.trim() === ""
      ? players
      : players.filter((p) =>
          p.username.toLowerCase().includes(search.toLowerCase())
        );

  const handleOpen = () => {
    setOpen(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
      <ComboboxWrapper ref={wrapperRef}>
        <ComboboxTrigger onClick={handleOpen} $hasValue={selected.length > 0}>
          <span>+ Seleccionar jugador...</span>
          <FiChevronDown
            style={{
              transition: "transform 0.2s",
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
            }}
          />
        </ComboboxTrigger>

        {open && (
          <ComboboxDropdown>
            <ComboboxSearch>
              <FiSearch size={13} />
              <input
                ref={inputRef}
                placeholder="Buscar jugador..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </ComboboxSearch>
            <ComboboxList>
              {filtered.length === 0 && <NoResults>Sin resultados</NoResults>}
              {filtered.map((p) => {
                const isSelected = selected.includes(p.playerId);
                return (
                  <ComboboxOption
                    key={p.playerId}
                    $selected={isSelected}
                    onClick={() => {
                      onToggle(p.playerId);
                    }}
                  >
                    {p.username} {isSelected && " ✓"}
                  </ComboboxOption>
                );
              })}
            </ComboboxList>
          </ComboboxDropdown>
        )}
      </ComboboxWrapper>

      {/* Selected tags */}
      {selected.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          {selected.map((pid) => {
            const p = players.find((x) => x.playerId === pid);
            if (!p) return null;
            return (
              <SelectedBadge key={pid} $color={color}>
                {p.username}
                <ClearBadgeBtn onClick={() => onToggle(pid)}>
                  <FiX size={12} />
                </ClearBadgeBtn>
              </SelectedBadge>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════ */

const AdminHallOfFame = () => {
  const { tournamentId } = useParams();
  const { user, accessToken } = useNavContext();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState(null);
  const [error, setError] = useState(null);

  const [tournamentInfo, setTournamentInfo] = useState(null);
  const [players, setPlayers] = useState([]);
  const [playerMap, setPlayerMap] = useState({});

  const [divisions, setDivisions] = useState([]);
  const [isAutoFilling, setIsAutoFilling] = useState(false);

  /* ── fetch ── */
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const tRes = await axios.get(api_v3_get_tournament_by_id(tournamentId), {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const tInfo = tRes.data;
      setTournamentInfo(tInfo);

      const pRes = await axios.get(
        api_v3_list_of_players_admin(tournamentId, false),
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const approved = pRes.data.filter((p) =>
        p.tournamentHistory.some(
          (h) => h.tournamentId === tournamentId && h.status === "APPROBED"
        )
      );
      // Sort alphabetically
      approved.sort((a, b) => a.username.localeCompare(b.username));
      setPlayers(approved);
      const pMap = {};
      approved.forEach((p) => {
        pMap[p.playerId] = p;
      });
      setPlayerMap(pMap);

      const sortedDivisions = [...(tInfo.divisions || [])].sort(
        (a, b) => a.sequence - b.sequence
      );
      let initialState = initDivisionState(sortedDivisions);

      try {
        const hofRes = await axios.get(api_v1_get_hall_of_fame(tournamentId), {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (hofRes.data && hofRes.data.divisions) {
          initialState = sortedDivisions.map((div) => {
            const saved = hofRes.data.divisions.find(
              (d) => d.division_name === div.name
            );
            if (!saved)
              return {
                division_name: div.name,
                divisionId: div.divisionId,
                champion_id: "",
                promotions: [],
                relegations: [],
              };
            return {
              division_name: div.name,
              divisionId: div.divisionId,
              champion_id: saved.champion?.playerId || "",
              promotions: (saved.promotions || [])
                .map((p) => p.playerId)
                .filter(Boolean),
              relegations: (saved.relegations || [])
                .map((p) => p.playerId)
                .filter(Boolean),
            };
          });
        }
      } catch (_) {
        // 404 → start empty
      }

      setDivisions(initialState);
    } catch (err) {
      console.error("Error loading Hall of Fame data:", err);
      setError("Error al cargar los datos. Comprueba que el torneo existe.");
    } finally {
      setIsLoading(false);
    }
  }, [tournamentId, accessToken]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* ── autofill ── */
  const handleAutoFill = async () => {
    if (!tournamentInfo) return;
    setIsAutoFilling(true);
    try {
      const sourceDivs = tournamentInfo.divisions || [];

      // Fetch all classifications first
      const newDivisionsState = [...divisions];
      
      for (let i = 0; i < newDivisionsState.length; i++) {
        const currentDiv = newDivisionsState[i];
        const sourceDiv = sourceDivs.find(d => d.divisionId === currentDiv.divisionId);
        if (!sourceDiv || !sourceDiv.groups) continue;

        let firstChampionSet = false;
        const newPromotions = [];
        const newRelegations = [];
        
        for (const group of sourceDiv.groups) {
          try {
            const clsRes = await axios.get(
              api_v3_get_classification(sourceDiv.divisionId, group.groupId),
              { headers: { Authorization: `Bearer ${accessToken}` } }
            );
            const playersData = clsRes.data.players || [];
            const sorted = [...playersData].sort((a, b) => {
              if (a.position === null) return 1;
              if (b.position === null) return -1;
              return a.position - b.position;
            });
            const valid = sorted.filter(p => p.position !== null);

            if (valid.length > 0) {
              const firstPlayerId = valid[0].playerId;
              const lastPlayerId = valid[valid.length - 1].playerId;
              
              if (sourceDiv.groups.length === 1 && !firstChampionSet) {
                currentDiv.champion_id = firstPlayerId;
                firstChampionSet = true;
              }
              
              if (!newPromotions.includes(firstPlayerId)) {
                newPromotions.push(firstPlayerId);
              }
              if (!newRelegations.includes(lastPlayerId)) {
                newRelegations.push(lastPlayerId);
              }
            }
          } catch (err) {
            console.error(err);
          }
        }
        
        currentDiv.promotions = Array.from(new Set([...currentDiv.promotions, ...newPromotions]));
        currentDiv.relegations = Array.from(new Set([...currentDiv.relegations, ...newRelegations]));
      }

      setDivisions(newDivisionsState);
      setSaveMsg({ type: "success", text: "Auto-fill completado. No olvides guardar." });
    } catch (err) {
      console.error(err);
      setSaveMsg({ type: "error", text: "Error en el auto-fill." });
    } finally {
      setIsAutoFilling(false);
      setTimeout(() => setSaveMsg(null), 4000);
    }
  };

  /* ── save ── */
  const handleSave = async () => {
    setIsSaving(true);
    setSaveMsg(null);
    try {
      const payload = {
        divisions: divisions.map((d) => ({
          division_name: d.division_name,
          champion_id: d.champion_id || null,
          promotions: d.promotions,
          relegations: d.relegations,
        })),
      };
      await axios.put(api_v1_save_hall_of_fame(tournamentId), payload, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setSaveMsg({ type: "success", text: "Hall of Fame guardado correctamente ✓" });
    } catch (err) {
      console.error("Error saving Hall of Fame:", err);
      setSaveMsg({ type: "error", text: "Error al guardar el Hall of Fame." });
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveMsg(null), 4000);
    }
  };

  /* ── helpers ── */
  const setChampion = (divIdx, playerId) =>
    setDivisions((prev) =>
      prev.map((d, i) => (i === divIdx ? { ...d, champion_id: playerId } : d))
    );

  const togglePlayer = (divIdx, field, playerId) =>
    setDivisions((prev) =>
      prev.map((d, i) => {
        if (i !== divIdx) return d;
        const list = d[field];
        const exists = list.includes(playerId);
        return {
          ...d,
          [field]: exists
            ? list.filter((id) => id !== playerId)
            : [...list, playerId],
        };
      })
    );

  /* ── auth guards ── */
  if (!user)
    return (
      <Wrapper>
        <p>Debes iniciar sesión para acceder a esta página.</p>
      </Wrapper>
    );
  if (!user.isAdmin && !user.isModerator)
    return (
      <Wrapper>
        <p>Lo siento, no tienes permiso para acceder aquí.</p>
      </Wrapper>
    );
  if (isLoading) return <Loading />;

  return (
    <Wrapper>
      {/* Header */}
      <div className="title">
        <h2>
          <FiAward style={{ marginRight: "0.5rem", verticalAlign: "middle" }} />
          Hall of Fame — {tournamentInfo?.name || `Torneo ${tournamentId}`}
        </h2>
        <div className="underline" />
      </div>

      <div className="top-bar">
        <Link to="/admin/" className="btn-back">
          <TfiAngleLeft /> Admin Home
        </Link>
        <button className="btn-save" onClick={handleSave} disabled={isSaving}>
          <FiSave />
          {isSaving ? " Guardando..." : " Guardar Hall of Fame"}
        </button>

        <div className="autofill-section">
          <button
            className="btn-autofill"
            onClick={handleAutoFill}
            disabled={isAutoFilling}
          >
            {isAutoFilling ? "Cargando..." : "AUTO-FILL CAMPEONES"}
          </button>
        </div>
      </div>

      {error && <AlertBox className="error">{error}</AlertBox>}
      {saveMsg && <AlertBox className={saveMsg.type}>{saveMsg.text}</AlertBox>}

      {/* Per-division cards */}
      {divisions.map((div, divIdx) => (
        <DivisionCard key={div.divisionId}>
          <h3 className="div-title">{div.division_name}</h3>

          {/* Champion */}
          <FieldGroup>
            <label>🏆 Campeón</label>
            <div style={{ display: "flex", alignItems: "center", gap: "0.8rem", flexWrap: "wrap" }}>
              <ChampionCombobox
                players={players}
                value={div.champion_id}
                onChange={(pid) => setChampion(divIdx, pid)}
              />
              {div.champion_id && playerMap[div.champion_id] && (
                <ChampionBadge>
                  🥇 {playerMap[div.champion_id].username}
                </ChampionBadge>
              )}
            </div>
          </FieldGroup>

          {/* Promotions + Relegations */}
          <TwoCol>
            <FieldGroup>
              <label>
                <FiArrowUp style={{ color: "#52c41a" }} /> Ascensos
                {div.promotions.length > 0 && (
                  <CountTag $color="promotion">{div.promotions.length}</CountTag>
                )}
              </label>
              <MultiSelectCombobox
                players={players}
                selected={div.promotions}
                onToggle={(pid) => togglePlayer(divIdx, "promotions", pid)}
                color="promotion"
              />
            </FieldGroup>

            <FieldGroup>
              <label>
                <FiArrowDown style={{ color: "#ff4d4f" }} /> Descensos
                {div.relegations.length > 0 && (
                  <CountTag $color="relegation">{div.relegations.length}</CountTag>
                )}
              </label>
              <MultiSelectCombobox
                players={players}
                selected={div.relegations}
                onToggle={(pid) => togglePlayer(divIdx, "relegations", pid)}
                color="relegation"
              />
            </FieldGroup>
          </TwoCol>

          {/* Summary */}
          <SummaryRow>
            <span className="tag promotion">↑ {div.promotions.length} ascensos</span>
            <span className="tag relegation">↓ {div.relegations.length} descensos</span>
          </SummaryRow>
        </DivisionCard>
      ))}

      <div style={{ marginTop: "2rem", textAlign: "right" }}>
        <button className="btn-save" onClick={handleSave} disabled={isSaving}>
          <FiSave />
          {isSaving ? " Guardando..." : " Guardar Hall of Fame"}
        </button>
      </div>
    </Wrapper>
  );
};

/* ══════════════════════ Styled Components ══════════════════════ */

const Wrapper = styled.section`
  margin: 2rem;

  .title {
    text-align: left;
    margin-bottom: 1.5rem;
    h2 {
      display: flex;
      align-items: center;
      font-size: 1.8rem;
    }
  }

  .underline {
    width: 60px;
    height: 4px;
    background: var(--clr-primary);
    margin-left: 0;
    margin-top: 0.4rem;
  }

  .top-bar {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 2rem;
    flex-wrap: wrap;
  }

  .btn-back {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.5rem 1rem;
    background: var(--clr-grey-d);
    color: var(--clr-white);
    border: 1px solid var(--clr-grey-1);
    border-radius: 6px;
    text-decoration: none;
    font-size: 0.9rem;
    transition: background 0.2s;
    &:hover {
      background: var(--clr-grey-c);
    }
  }

  .btn-save {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.55rem 1.4rem;
    background: var(--clr-primary);
    color: #fff;
    border: none;
    border-radius: 6px;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.2s;
    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    &:hover:not(:disabled) {
      opacity: 0.85;
    }
  }
  .autofill-section {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-left: auto;
    background: var(--clr-grey-d);
    padding: 0.4rem 0.8rem;
    border-radius: 6px;
    border: 1px solid var(--clr-grey-1);

    span {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--clr-white);
    }

    select {
      background: var(--clr-black);
      color: var(--clr-white);
      border: 1px solid var(--clr-grey-1);
      padding: 0.3rem 0.5rem;
      border-radius: 4px;
      font-size: 0.85rem;
    }
  }

  .btn-autofill {
    display: inline-flex;
    align-items: center;
    padding: 0.35rem 0.8rem;
    background: #eab308; /* Yellow similar to the one in /groups-management */
    color: #422006;
    border: none;
    border-radius: 4px;
    font-size: 0.85rem;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.2s;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    
    &:hover:not(:disabled) {
      background: #facc15;
    }
  }
`;

const AlertBox = styled.div`
  padding: 0.85rem 1.2rem;
  border-radius: 6px;
  margin-bottom: 1.2rem;
  font-weight: 500;
  &.success {
    background: #162312;
    color: #52c41a;
    border: 1px solid #274916;
  }
  &.error {
    background: #2a1215;
    color: #ff4d4f;
    border: 1px solid #5c2223;
  }
`;

const DivisionCard = styled.div`
  background: var(--clr-grey-d, #1a1a2e);
  border: 1px solid var(--clr-grey-c, #292945);
  border-radius: 10px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;

  .div-title {
    margin: 0 0 1.2rem;
    font-size: 1.2rem;
    color: var(--clr-primary, #7a5af8);
    border-bottom: 1px solid var(--clr-grey-c, #292945);
    padding-bottom: 0.6rem;
  }
`;

const TwoCol = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-top: 1rem;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const FieldGroup = styled.div`
  margin-bottom: 1rem;

  label {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.82rem;
    font-weight: 700;
    color: var(--clr-grey-1, #a0a0b0);
    margin-bottom: 0.55rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
`;

const CountTag = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  font-size: 0.72rem;
  font-weight: 700;
  background: ${({ $color }) =>
    $color === "promotion"
      ? "rgba(82,196,26,0.25)"
      : "rgba(255,77,79,0.25)"};
  color: ${({ $color }) =>
    $color === "promotion" ? "#52c41a" : "#ff4d4f"};
  margin-left: 2px;
`;

const ChampionBadge = styled.div`
  display: inline-flex;
  align-items: center;
  padding: 0.28rem 0.75rem;
  background: linear-gradient(135deg, #b8860b, #ffd700);
  color: #1a1000;
  border-radius: 20px;
  font-weight: 700;
  font-size: 0.88rem;
  white-space: nowrap;
`;

/* ── Combobox ── */

const ComboboxWrapper = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 4px;
`;

const ComboboxTrigger = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  min-width: 220px;
  padding: 0.42rem 0.75rem;
  background: var(--clr-black, #0d0d1a);
  color: ${({ $hasValue }) => ($hasValue ? "var(--clr-white, #fff)" : "#888")};
  border: 1px solid var(--clr-grey-1, #444);
  border-radius: 6px;
  font-size: 0.93rem;
  cursor: pointer;
  transition: border-color 0.15s;

  &:hover,
  &:focus {
    border-color: var(--clr-primary, #7a5af8);
    outline: none;
  }
`;

const ClearBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  background: rgba(255, 255, 255, 0.08);
  border: none;
  border-radius: 50%;
  color: #aaa;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;

  &:hover {
    background: rgba(255, 77, 79, 0.2);
    color: #ff4d4f;
  }
`;

const ComboboxDropdown = styled.div`
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  z-index: 999;
  width: 280px;
  background: #1a1a2e;
  border: 1px solid var(--clr-grey-1, #444);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55);
  overflow: hidden;
`;

const ComboboxSearch = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid var(--clr-grey-c, #292945);
  color: #888;

  input {
    flex: 1;
    background: transparent;
    border: none;
    color: var(--clr-white, #fff);
    font-size: 0.9rem;
    outline: none;

    &::placeholder {
      color: #666;
      font-style: italic;
    }
  }
`;

const ComboboxList = styled.div`
  max-height: 220px;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: #444;
    border-radius: 2px;
  }
`;

const ComboboxOption = styled.div`
  padding: 0.42rem 0.85rem;
  font-size: 0.9rem;
  cursor: pointer;
  background: ${({ $selected }) =>
    $selected ? "rgba(122,90,248,0.18)" : "transparent"};
  color: ${({ $selected }) =>
    $selected ? "var(--clr-primary, #7a5af8)" : "var(--clr-white, #eee)"};
  font-weight: ${({ $selected }) => ($selected ? "600" : "400")};
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  transition: background 0.12s;

  &:hover {
    background: rgba(122, 90, 248, 0.1);
  }

  &:last-child {
    border-bottom: none;
  }
`;

const NoResults = styled.div`
  color: #666;
  font-style: italic;
  font-size: 0.85rem;
  text-align: center;
`;

/* ── Selected Badges ── */

const SelectedBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.6rem;
  background: ${({ $color }) =>
    $color === "promotion" ? "rgba(82, 196, 26, 0.12)" : "rgba(255, 77, 79, 0.12)"};
  color: ${({ $color }) =>
    $color === "promotion" ? "#52c41a" : "#ff4d4f"};
  border: 1px solid
    ${({ $color }) =>
      $color === "promotion" ? "rgba(82, 196, 26, 0.3)" : "rgba(255, 77, 79, 0.3)"};
  border-radius: 12px;
  font-size: 0.82rem;
  font-weight: 600;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
`;

const ClearBadgeBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  padding: 0;
  margin-left: 2px;
  color: inherit;
  opacity: 0.6;
  cursor: pointer;
  transition: opacity 0.15s;

  &:hover {
    opacity: 1;
  }
`;

const SummaryRow = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;

  .tag {
    padding: 0.22rem 0.65rem;
    border-radius: 20px;
    font-size: 0.8rem;
    font-weight: 600;

    &.promotion {
      background: rgba(82, 196, 26, 0.12);
      color: #52c41a;
      border: 1px solid rgba(82, 196, 26, 0.25);
    }

    &.relegation {
      background: rgba(255, 77, 79, 0.12);
      color: #ff4d4f;
      border: 1px solid rgba(255, 77, 79, 0.25);
    }
  }
`;

export default AdminHallOfFame;
