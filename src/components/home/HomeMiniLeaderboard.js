import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import axios from "axios";
import { api_v3_leaderboard } from "../../utils/constants";

const HomeMiniLeaderboard = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await axios.get(api_v3_leaderboard());
        if (!cancelled) {
          const data = res.data || {};
          const items = data.items || [];
          setEntries(items.slice(0, 10));
          setError(false);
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

  const getInitialAvatar = (name) => {
    const initial = (name || "?")[0].toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28">
      <rect width="28" height="28" rx="14" fill="#3a3a4a"/>
      <text x="14" y="14" text-anchor="middle" dominant-baseline="central" fill="rgba(255,255,255,0.6)" font-family="sans-serif" font-size="14" font-weight="600">${initial}</text>
    </svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  };

  return (
    <Wrapper className="v-anim-fade-up v-delay-4">
      <HeaderRow>
        <SectionLabel>CLASIFICACIÓN</SectionLabel>
        <ViewAllLink to="/leaderboard">VER TODO →</ViewAllLink>
      </HeaderRow>
      <SectionTitle>TOP 10</SectionTitle>

      {loading && (
        <StateText>Cargando...</StateText>
      )}

      {error && (
        <StateText>Error al cargar</StateText>
      )}

      {!loading && !error && entries.length === 0 && (
        <StateText>Sin datos</StateText>
      )}

      {!loading && !error && entries.length > 0 && (
        <List>
          {entries.map((entry, i) => (
            <Row key={entry.playerId}>
              <Rank>{i + 1}</Rank>
              <PlayerInfo>
                <Avatar
                  src={
                    entry.discordAvatarURL ||
                    "https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/default-avatar.png"
                  }
                  alt={entry.username}
                  onError={(e) => {
                    if (!e.target.dataset.fallback) {
                      e.target.dataset.fallback = "1";
                      e.target.src = getInitialAvatar(entry.username);
                    }
                  }}
                />
                <NameLink to={`/player/${entry.playerId}`}>
                  {entry.username}
                </NameLink>
              </PlayerInfo>
              <Elo>{entry.avgElo ?? "—"}</Elo>
            </Row>
          ))}
        </List>
      )}
    </Wrapper>
  );
};

const Wrapper = styled.div`
  background: var(--v-surface);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 20px;
  padding: 1.5rem;
  opacity: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.25rem;
`;

const SectionLabel = styled.p`
  font-family: var(--v-font-mono);
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1.8px;
  color: var(--v-mint);
  margin: 0;
`;

const ViewAllLink = styled(Link)`
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--v-secondary);
  text-decoration: none;
  transition: color 0.15s ease;

  &:hover {
    color: var(--v-mint);
  }
`;

const SectionTitle = styled.h2`
  font-family: var(--v-font-ui);
  font-size: 24px;
  font-weight: 700;
  line-height: 1;
  color: var(--v-white);
  margin: 0 0 1rem 0;

  @media (max-width: 768px) {
    font-size: 20px;
  }
`;

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  flex: 1;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.45rem 0.5rem;
  border-radius: 10px;
  transition: background 0.15s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.03);
  }
`;

const Rank = styled.span`
  font-family: var(--v-font-mono);
  font-size: 12px;
  font-weight: 700;
  color: var(--v-secondary);
  min-width: 22px;
  text-align: center;
  flex-shrink: 0;
`;

const PlayerInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
  min-width: 0;
`;

const Avatar = styled.img`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
`;

const NameLink = styled(Link)`
  font-family: var(--v-font-ui);
  font-size: 13px;
  font-weight: 600;
  color: var(--v-white);
  text-decoration: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.15s ease;

  &:hover {
    color: var(--v-mint);
  }
`;

const Elo = styled.span`
  font-family: var(--v-font-mono);
  font-size: 13px;
  font-weight: 700;
  color: var(--v-mint);
  flex-shrink: 0;
`;

const StateText = styled.p`
  font-family: var(--v-font-body);
  font-size: 13px;
  color: var(--v-secondary);
  text-align: center;
  padding: 2rem 0;
  margin: auto;
`;

export default HomeMiniLeaderboard;
