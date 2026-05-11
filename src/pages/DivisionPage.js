import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";
import styled from "styled-components";
import {
  api_v3_get_division_by_id,
  api_v3_get_classification,
  api_v3_get_tournament_by_id,
  api_v3_get_matches_by_tournament_division_group,
} from "../utils/constants";
import { ListView, Loading } from "../components";

const MATCH_FINISHED = "FINISHED";
const MATCH_REVIEWED = "REVIEWED";

function fmtYMD(d) {
  const date = new Date(d);
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}

const DivisionPage = () => {
  const { divisionId, groupId } = useParams();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [division, setDivision] = useState(null);
  const [groupInfo, setGroupInfo] = useState(null);
  const [tournamentId, setTournamentId] = useState(null);
  const [tournamentName, setTournamentName] = useState("");
  const [divisions, setDivisions] = useState([]);
  const [showDivisions, setShowDivisions] = useState(false);
  const [classification, setClassification] = useState(null);

  const [tickerMatches, setTickerMatches] = useState([]);
  const [tickerPaused, setTickerPaused] = useState(false);

  useEffect(() => {
    if (!divisionId || !groupId) return;

    const load = async () => {
      setLoading(true);
      setError(false);
      try {
        const divRes = await axios.get(api_v3_get_division_by_id(divisionId));
        if (divRes.status !== 200) { setError(true); setLoading(false); return; }
        const divInfo = divRes.data;
        setDivision(divInfo);
        setTournamentId(divInfo.tournamentId);

        const group = (divInfo.groups || []).find((g) => g.groupId === groupId);
        if (group) setGroupInfo(group);

        const classRes = await axios.get(api_v3_get_classification(divisionId, groupId));
        if (classRes.status === 200) setClassification(classRes.data);

        const tournRes = await axios.get(api_v3_get_tournament_by_id(divInfo.tournamentId));
        if (tournRes.status === 200) {
          const tData = tournRes.data;
          if (tData.name) setTournamentName(tData.name);
          const sorted = (tData.divisions || []).sort((a, b) => a.sequence > b.sequence ? 1 : -1);
          setDivisions(sorted);
        }

        setLoading(false);
      } catch (err) {
        setError(true);
        setLoading(false);
      }
    };

    load();
  }, [divisionId, groupId]);

  useEffect(() => {
    if (!tournamentId || !divisionId || !groupId) return;
    const loadMatches = async () => {
      try {
        const res = await axios.get(
          api_v3_get_matches_by_tournament_division_group(tournamentId, divisionId, groupId)
        );
        if (res.status === 200) setTickerMatches(res.data || []);
      } catch (_) {}
    };
    loadMatches();
  }, [tournamentId, divisionId, groupId]);

  const today = new Date();
  const todayStr = fmtYMD(today);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = fmtYMD(tomorrow);

  const nowTicker = tickerMatches.filter((m) => {
    if (m.status === "HIDDEN") return false;
    if (!m.matchDate) return false;
    const d = fmtYMD(new Date(m.matchDate));
    return d === todayStr || d === tomorrowStr;
  });

  const formatTime = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleString("es-ES", {
        hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid",
      });
    } catch { return ""; }
  };

  if (loading) {
    return (
      <Canvas>
        <Loading />
      </Canvas>
    );
  }

  if (error || !division) {
    return (
      <Canvas>
        <ErrorBox>Error cargando los datos de la clasificación.</ErrorBox>
      </Canvas>
    );
  }

  const tickerItems = [...nowTicker, ...nowTicker, ...nowTicker];

  return (
    <Canvas className="v-noise">
      <Inner>
        {/* Breadcrumb */}
        <Breadcrumb>
          <BcrumbLink to={`/`}>{tournamentName || "Inicio"}</BcrumbLink>
          <Sep>/</Sep>
          <BcrumbCurrent onClick={() => setShowDivisions(!showDivisions)}>
            {division.name}
          </BcrumbCurrent>
          <Sep>/</Sep>
          <BcrumbDim>{groupInfo?.name}</BcrumbDim>
        </Breadcrumb>

        {showDivisions && divisions.length > 0 && (
          <DivDropdown>
            {divisions.map((d) => (
              <DivOption key={d.divisionId} onClick={() => setShowDivisions(false)}>
                <Link to={`/division/${d.divisionId}/group/${(d.groups && d.groups[0])?.groupId || ""}`}>
                  {d.name}
                </Link>
              </DivOption>
            ))}
          </DivDropdown>
        )}

        {/* Ticker */}
        {nowTicker.length > 0 && (
          <TickerTrack
            onMouseEnter={() => setTickerPaused(true)}
            onMouseLeave={() => setTickerPaused(false)}
          >
            <TickerScroller style={{ animationPlayState: tickerPaused ? "paused" : "running" }}>
              {tickerItems.map((m, i) => {
                const isFinished = m.status === MATCH_FINISHED || m.status === MATCH_REVIEWED;
                const winnerA = isFinished && ((m.playerAresult || 0) > (m.playerBresult || 0) || m.playerAaw === "AW");
                const winnerB = isFinished && ((m.playerBresult || 0) > (m.playerAresult || 0) || m.playerBaw === "AW");
                return (
                  <Tile key={`${m.matchId}-${i}`}>
                    <TickerLink to={`/match/${m.matchId}/detail`}>
                      <TimeBox>
                        <TickerDot />
                        <TickerTime>{formatTime(m.matchDate)}</TickerTime>
                      </TimeBox>
                      <TickerTeams>
                        <TickerPlayer className={winnerA ? "win" : ""}>{m.playerAusername}</TickerPlayer>
                        {isFinished ? (
                          <TickerScore className={winnerA ? "win" : ""}>{m.playerAaw || m.playerAresult}</TickerScore>
                        ) : (
                          <TickerVs>VS</TickerVs>
                        )}
                        <TickerPlayer className={winnerB ? "win" : ""}>{m.playerBusername}</TickerPlayer>
                        {isFinished ? (
                          <TickerScore className={winnerB ? "win" : ""}>{m.playerBaw || m.playerBresult}</TickerScore>
                        ) : null}
                      </TickerTeams>
                    </TickerLink>
                  </Tile>
                );
              })}
            </TickerScroller>
          </TickerTrack>
        )}

        {/* Group pills + phase */}
        <TopBar>
          <GroupPills>
            {division.groups?.map((group) => (
              <Pill
                key={group.groupId}
                as={Link}
                to={`/division/${division.divisionId}/group/${group.groupId}`}
                className={group.groupId === groupId ? "active" : ""}
              >
                {group.name}
              </Pill>
            ))}
          </GroupPills>
          <PhasePill className="active">LIGA</PhasePill>
        </TopBar>

        {/* Classification */}
        {classification ? (
          <ListView classification={classification} />
        ) : (
          <Loading />
        )}
      </Inner>
    </Canvas>
  );
};

const Canvas = styled.main`
  background: var(--v-canvas);
  min-height: 100vh;
  padding: 1.5rem;
  position: relative;

  @media (min-width: 1024px) {
    padding: 2.5rem;
  }
`;

const Inner = styled.div`
  max-width: 1280px;
  margin: 0 auto;
`;

const ErrorBox = styled.div`
  font-family: var(--v-font-body);
  font-size: 16px;
  color: var(--v-secondary);
  text-align: center;
  padding: 4rem 2rem;
`;

/* Breadcrumb */
const Breadcrumb = styled.nav`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
`;

const Sep = styled.span`
  font-family: var(--v-font-mono);
  font-size: 12px;
  color: var(--v-secondary);
  opacity: 0.3;
`;

const BcrumbLink = styled(Link)`
  font-family: var(--v-font-mono);
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: var(--v-secondary);
  text-decoration: none;
  transition: color var(--v-transition);

  &:hover {
    color: var(--v-hover);
  }
`;

const BcrumbCurrent = styled.span`
  font-family: var(--v-font-mono);
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: var(--v-mint);
  cursor: pointer;
  transition: opacity var(--v-transition);

  &:hover {
    opacity: 0.7;
  }
`;

const BcrumbDim = styled.span`
  font-family: var(--v-font-mono);
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: var(--v-secondary);
  opacity: 0.6;
`;

/* Divisions dropdown */
const DivDropdown = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 1.5rem;
  padding: 0.75rem;
  background: var(--v-surface);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 12px;
`;

const DivOption = styled.div`
  a {
    font-family: var(--v-font-mono);
    font-size: 10px;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    color: var(--v-secondary);
    text-decoration: none;
    padding: 3px 10px;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 999px;
    transition: border-color var(--v-transition), color var(--v-transition);

    &:hover {
      border-color: rgba(255,255,255,0.15);
      color: var(--v-white);
    }
  }
`;

/* Ticker */
const TickerTrack = styled.div`
  background: var(--v-surface);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 20px;
  padding: 0.6rem 0;
  overflow: hidden;
  margin-bottom: 1.5rem;
  position: relative;

  &::before, &::after {
    content: '';
    position: absolute;
    top: 0; bottom: 0;
    width: 60px;
    z-index: 2;
    pointer-events: none;
  }
  &::before {
    left: 0;
    background: linear-gradient(90deg, var(--v-canvas), transparent);
  }
  &::after {
    right: 0;
    background: linear-gradient(90deg, transparent, var(--v-canvas));
  }
`;

const TickerScroller = styled.div`
  display: flex;
  gap: 0.75rem;
  width: max-content;
  animation: dtickerScroll 80s linear infinite;

  @keyframes dtickerScroll {
    0% { transform: translateX(0); }
    100% { transform: translateX(-33.333%); }
  }
`;

const Tile = styled.div`
  flex-shrink: 0;
`;

const TickerLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.35rem 0.8rem;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
  text-decoration: none;
  color: inherit;
  transition: border-color var(--v-transition), background var(--v-transition);

  &:hover {
    border-color: rgba(60, 255, 208, 0.3);
    background: rgba(60, 255, 208, 0.06);
  }
`;

const TimeBox = styled.div`
  display: flex;
  align-items: center;
  gap: 0.3rem;
  min-width: 3.5rem;
`;

const TickerDot = styled.div`
  width: 5px; height: 5px;
  border-radius: 50%;
  background: var(--v-mint);
  flex-shrink: 0;
`;

const TickerTime = styled.span`
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--v-secondary);
  white-space: nowrap;
`;

const TickerTeams = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const TickerPlayer = styled.span`
  font-family: var(--v-font-ui);
  font-size: 12px;
  font-weight: 500;
  color: var(--v-white);
  white-space: nowrap;

  &.win { color: var(--v-mint); font-weight: 600; }
`;

const TickerVs = styled.span`
  font-family: var(--v-font-mono);
  font-size: 8px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  color: var(--v-secondary);
  opacity: 0.3;
`;

const TickerScore = styled.span`
  font-family: var(--v-font-mono);
  font-size: 12px;
  font-weight: 700;
  color: var(--v-secondary);
  min-width: 1rem;
  text-align: center;

  &.win { color: var(--v-mint); }
`;

/* Top bar: group pills + phase */
const TopBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
`;

const GroupPills = styled.div`
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
`;

const Pill = styled(Link)`
  display: inline-block;
  padding: 6px 16px;
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--v-secondary);
  background: var(--v-surface);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 999px;
  text-decoration: none;
  transition: border-color var(--v-transition), color var(--v-transition), background var(--v-transition);

  &:hover {
    border-color: rgba(255, 255, 255, 0.2);
    color: var(--v-white);
    background: rgba(255, 255, 255, 0.04);
  }

  &.active {
    color: var(--v-black);
    background: var(--v-mint);
    border-color: var(--v-mint);
  }
`;

const PhasePill = styled.span`
  display: inline-block;
  padding: 6px 16px;
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  border-radius: 999px;
  margin-left: auto;

  &.active {
    color: var(--v-black);
    background: var(--v-gold);
    border-color: var(--v-gold);
  }
`;

export default DivisionPage;
