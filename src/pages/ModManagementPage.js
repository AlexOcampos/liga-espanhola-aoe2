import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { TfiAngleLeft, TfiSearch } from "react-icons/tfi";
import axios from "axios";
import { useNavContext } from "../context/nav_context";
import { Loading } from "../components";
import {
  api_v3_get_moderators,
  api_v3_list_of_players_admin,
  api_v3_update_player_roles,
} from "../utils/constants";

const ModManagementPage = () => {
  const { user } = useNavContext();
  const [isLoading, setIsLoading] = useState(true);
  const [moderators, setModerators] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchModerators = async () => {
      setIsLoading(true);
      try {
        const { data } = await axios.get(api_v3_get_moderators());
        setModerators(data);
        setError(null);
      } catch (error) {
        console.error("Error fetching moderators:", error);
        setError("Error al cargar los moderadores");
      } finally {
        setIsLoading(false);
      }
    };

    fetchModerators();
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      // Use null to avoid adding tournamentId parameter
      const { data } = await axios.get(api_v3_list_of_players_admin(null));
      const filteredPlayers = data.filter(
        (player) =>
          player.username.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !moderators.some((mod) => mod.playerId === player.playerId)
      );
      setSearchResults(filteredPlayers);
      setError(null);
    } catch (error) {
      console.error("Error searching players:", error);
      setError("Error al buscar jugadores");
    }
  };

  const addModerator = async (player) => {
    try {
      await axios.put(api_v3_update_player_roles(player.playerId), {
        isAdmin: player.isAdmin,
        isModerator: true,
      });
      setModerators([...moderators, player]);
      setSearchResults(
        searchResults.filter((p) => p.playerId !== player.playerId)
      );
      setError(null);
    } catch (error) {
      console.error("Error adding moderator:", error);
      setError("Error al añadir moderador");
    }
  };

  const removeModerator = async (player) => {
    try {
      await axios.put(api_v3_update_player_roles(player.playerId), {
        isAdmin: player.isAdmin,
        isModerator: false,
      });
      setModerators(
        moderators.filter((mod) => mod.playerId !== player.playerId)
      );
      setError(null);
    } catch (error) {
      console.error("Error removing moderator:", error);
      setError("Error al quitar moderador");
    }
  };

  if (!user || !user.isAdmin) {
    return (
      <Wrapper>
        Lo siento, pero estás intentando acceder a donde no debes.
      </Wrapper>
    );
  }

  if (isLoading) return <Loading />;

  return (
    <Wrapper>
      <div className="title">
        <h2>Gestión de Moderadores</h2>
        <div className="underline"></div>
      </div>

      <div className="other-options">
        <Link to="/admin/" className="btn">
          <TfiAngleLeft />
          Admin Home
        </Link>
      </div>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      <SearchSection>
        <h3>Añadir Moderador</h3>
        <div className="search-container">
          <input
            type="text"
            placeholder="Buscar por username..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
          />
          <button onClick={handleSearch}>
            <TfiSearch />
            Buscar
          </button>
        </div>

        {searchResults.length > 0 && (
          <SearchResults>
            {searchResults.map((player) => (
              <PlayerItem key={player.playerId}>
                <div className="player-info">
                  <span>{player.username}</span>
                </div>
                <button
                  className="add-button"
                  onClick={() => addModerator(player)}
                >
                  Añadir como Moderador
                </button>
              </PlayerItem>
            ))}
          </SearchResults>
        )}
      </SearchSection>

      <ModeratorSection>
        <h3>Moderadores Actuales</h3>
        {moderators.length === 0 ? (
          <p>No hay moderadores configurados.</p>
        ) : (
          <ModeratorList>
            {moderators.map((moderator) => (
              <PlayerItem key={moderator.playerId}>
                <div className="player-info">
                  <span>{moderator.username}</span>
                </div>
                <button
                  className="remove-button"
                  onClick={() => removeModerator(moderator)}
                >
                  Quitar Moderador
                </button>
              </PlayerItem>
            ))}
          </ModeratorList>
        )}
      </ModeratorSection>
    </Wrapper>
  );
};

const Wrapper = styled.section`
  margin: 2rem;

  .title {
    text-align: left;
    margin-bottom: 2rem;
  }

  .underline {
    width: 50px;
    height: 4px;
    background: var(--clr-primary);
    margin-left: 0;
    margin-bottom: 1rem;
  }

  .other-options {
    margin-bottom: 2rem;
  }
`;

const ErrorMessage = styled.div`
  background-color: #f8d7da;
  color: #721c24;
  padding: 1rem;
  margin-bottom: 1rem;
  border-radius: 4px;
  border: 1px solid #f5c6cb;
`;

const SearchSection = styled.div`
  background-color: var(--clr-grey-d);
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 2rem;

  h3 {
    margin-top: 0;
    margin-bottom: 1.5rem;
    color: var(--clr-white);
  }

  .search-container {
    display: flex;
    gap: 1rem;
    margin-bottom: 1rem;

    input {
      flex: 1;
      padding: 0.5rem;
      border: 1px solid var(--clr-grey-1);
      border-radius: 4px;
      background: var(--clr-white);
      color: var(--clr-black);
    }

    button {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      background-color: var(--clr-primary);
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;

      &:hover {
        background-color: var(--clr-primary-dark);
      }
    }
  }
`;

const SearchResults = styled.div`
  background-color: var(--clr-black);
  padding: 1rem;
  border-radius: 4px;
`;

const ModeratorSection = styled.div`
  background-color: var(--clr-grey-d);
  padding: 1.5rem;
  border-radius: 8px;

  h3 {
    margin-top: 0;
    margin-bottom: 1.5rem;
    color: var(--clr-white);
  }
`;

const ModeratorList = styled.div`
  background-color: var(--clr-black);
  padding: 1rem;
  border-radius: 4px;
`;

const PlayerItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  border-bottom: 1px solid var(--clr-grey-d);

  &:last-child {
    border-bottom: none;
  }

  .player-info {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  button {
    padding: 0.3rem 0.8rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;

    &.add-button {
      background-color: #28a745;
      color: white;

      &:hover {
        background-color: #218838;
      }
    }

    &.remove-button {
      background-color: #dc3545;
      color: white;

      &:hover {
        background-color: #c82333;
      }
    }
  }
`;

export default ModManagementPage;
