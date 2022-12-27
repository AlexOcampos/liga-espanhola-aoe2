import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import styled from "styled-components";
import axios from "axios";

import { Flag, MatchDetailSection, MatchAdmin } from "../components";

import { seasons, match_detail_url, clans } from "../utils/constants";

const MatchPage = () => {
  const { matchId } = useParams();
  const [matchIdentifier, setMatchIdentifier] = useState(matchId);
  const [match, setMatch] = useState();
  const [seasonName, setSeasonName] = useState();
  const [divisionName, setDivisionName] = useState();
  const [matchInfoLoading, setMatchInfoLoading] = useState();
  const [matchInfoError, setMatchInfoError] = useState();
  let search = window.location.search;
  let params = new URLSearchParams(search);

  // eslint-disable-next-line
  const [isAdmin, setIsAdmin] = useState(params.get("admin"));
  // eslint-disable-next-line
  const [saveMatchInfoLoading, setSaveMatchInfoLoading] = useState();
  // eslint-disable-next-line
  const [saveMatchInfoError, setSaveMatchInfoError] = useState();
  const [playerAClanImg, setPlayerAClanImg] = useState("");
  const [playerBClanImg, setPlayerBClanImg] = useState("");

  useEffect(() => {
    setMatchIdentifier(matchId);
    console.log(`matchId: ${matchId}`);
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    async function fetchData() {
      setMatchInfoLoading(true);
      setMatchInfoError(false);
      try {
        const response = await axios.get(
          `${match_detail_url}/${matchIdentifier}`
        );
        setMatchInfoLoading(false);
        if (response.status === 200) {
          console.log(response.data);
          setMatch(response.data);
        } else {
          setMatchInfoError(true);
        }
      } catch (error) {
        setMatchInfoLoading(false);
        setMatchInfoError(true);
      }
    }
    fetchData();
  }, [matchIdentifier]);

  useEffect(() => {
    if (match) {
      var filtered_seasons = seasons.filter((s) => s.id === match.season);
      if (filtered_seasons && filtered_seasons.length > 0) {
        setSeasonName(filtered_seasons[0].name);

        var filtered_divs = filtered_seasons[0].groups.filter(
          (div) => div.id === match.division_id
        );
        if (filtered_divs && filtered_divs.length > 0) {
          setDivisionName(
            `${filtered_divs[0].name} > Grupo ${filtered_divs[0].group}`
          );
        }
      }

      // player clan images
      var clanPlayerAFil = clans.filter((c) => c.id === match.player_a_clan);
      if (clanPlayerAFil && clanPlayerAFil.length > 0) {
        setPlayerAClanImg(clanPlayerAFil[0].image);
      }
      var clanPlayerBFil = clans.filter((c) => c.id === match.player_b_clan);
      if (clanPlayerBFil && clanPlayerBFil.length > 0) {
        setPlayerBClanImg(clanPlayerBFil[0].image);
      }
    }
  }, [match]);

  const saveMatch = (modifiedMatch) => {
    async function saveMatchData(modifiedMatch) {
      setSaveMatchInfoLoading(true);
      setSaveMatchInfoError(false);
      try {
        console.log(`Saving: ${JSON.stringify(match)}`);
        const response = await axios.put(
          `${match_detail_url}/${matchIdentifier}`,
          modifiedMatch ? modifiedMatch : match
        );
        setSaveMatchInfoLoading(false);
        if (response.status === 200) {
          console.log("Match saved");
        } else {
          setSaveMatchInfoError(true);
        }
      } catch (error) {
        setSaveMatchInfoLoading(false);
        setSaveMatchInfoError(true);
      }
    }
    saveMatchData(modifiedMatch);
  };

  if (matchInfoLoading) {
    return (
      <main>
        <Wrapper className="page section section-center">
          <div className="error">Cargando...</div>
        </Wrapper>
      </main>
    );
  }

  if (matchInfoError) {
    return (
      <main>
        <Wrapper className="page section section-center">
          <div className="error">
            Error cargando la info del partido. Contacta con los
            administradores.
          </div>
        </Wrapper>
      </main>
    );
  }

  console.log(match);

  if (!match) {
    return (
      <main>
        <Wrapper className="page section section-center">
          <div className="error">Partido no encontrado</div>
        </Wrapper>
      </main>
    );
  }

  if (match && match.status === "HIDDEN") {
    return (
      <main>
        <Wrapper className="page section section-center">
          <div className="error">
            Listillo!!! Este partido todavía es secreto. En breve se anunciará
          </div>
        </Wrapper>
      </main>
    );
  }

  const seasonLink =
    match.season === 5 ? "/temporada-5" : `/season/${match.season}`;
  const groupLink = `/season/${match.season}/group/${match.division_id}`;

  return (
    <main>
      <Wrapper className="page section section-center">
        <article>
          <p className="breadcrumb">
            <span className="no-mobile">
              Liga Española <span className="separator">&gt;</span>{" "}
            </span>
            <span>
              <Link to={seasonLink}>{seasonName}</Link>
            </span>{" "}
            <span className="separator">&gt;</span>
            <span>
              <Link to={groupLink}>{divisionName}</Link>
            </span>
            <span className="separator">&gt;</span>
            <span>
              {match.player_a_username} vs {match.player_b_username}
            </span>
          </p>

          <div className="row-2">
            <div className="flag">
              <Flag
                playerName={match.player_a_username}
                playerImg={
                  playerAClanImg
                    ? `https://alexocampos.github.io/liga-espanhola-aoe2-static/clans/${playerAClanImg}`
                    : ""
                }
                playerClan=""
                haloColor="#6bb621"
                flagColor="#e4ec8b"
                playerDiscord={match.player_a_discord}
                playerAoe2netPrincipal={match.player_a_aoe2net_principal}
                playerAoe2netSecondary1={match.player_a_aoe2net_secondary_1}
                playerAoe2netSecondary2={match.player_a_aoe2net_secondary_2}
              />
            </div>

            <div className="no-mobile">
              {isAdmin ? (
                <MatchAdmin
                  match={match}
                  isAdmin={isAdmin}
                  setMatch={setMatch}
                  saveMatch={saveMatch}
                  divisionName={divisionName}
                />
              ) : (
                <MatchDetailSection
                  match={match}
                  isAdmin={isAdmin}
                  setMatch={setMatch}
                  saveMatch={saveMatch}
                  divisionName={divisionName}
                />
              )}
            </div>

            <div className="flag">
              <Flag
                playerName={match.player_b_username}
                playerImg={
                  playerBClanImg
                    ? `https://alexocampos.github.io/liga-espanhola-aoe2-static/clans/${playerBClanImg}`
                    : ""
                }
                flagColor="#F7A399"
                playerDiscord={match.player_b_discord}
                playerAoe2netPrincipal={match.player_b_aoe2net_principal}
                playerAoe2netSecondary1={match.player_b_aoe2net_secondary_1}
                playerAoe2netSecondary2={match.player_b_aoe2net_secondary_2}
              />
            </div>
          </div>
          <div className="row-2 no-web">
            <div>
              {isAdmin ? (
                <MatchAdmin
                  match={match}
                  isAdmin={isAdmin}
                  setMatch={setMatch}
                  saveMatch={saveMatch}
                  divisionName={divisionName}
                />
              ) : (
                <MatchDetailSection
                  match={match}
                  isAdmin={isAdmin}
                  setMatch={setMatch}
                  saveMatch={saveMatch}
                  divisionName={divisionName}
                />
              )}
            </div>
          </div>
        </article>

        <img
          className="background"
          src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/bannerE.png"
          alt="background 1"
        />
      </Wrapper>
    </main>
  );
};

const Wrapper = styled.section`
  padding: 1rem 0;

  .breadcrumb {
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
    width: 100%;
    margin-bottom: 5rem;

    .separator {
      margin-left: 0.5rem;
      margin-right: 0.5rem;
    }
  }

  article {
    display: flex;
  }

  .row-2 {
    display: flex;
    justify-content: space-between;
    width: 100%;
  }

  .flag {
  }

  .background {
    width: 100%;
    position: absolute;
    z-index: -10;
    top: var(--header-height);
    right: 0;
    opacity: 0.5;
  }

  article {
    display: flex;
    justify-content: center;
    flex-direction: column;
    align-items: center;
  }

  .opponents {
    font-size: 2rem;

    b {
      margin-right: 2.5rem;
      margin-left: 2.5rem;
      font-size: 2.5rem;
    }
  }

  .result {
    display: flex;
    justify-content: center;
    font-size: 4.5rem;

    div {
      font-size: 1.5rem;
      text-transform: none;
    }
  }
  .edit-icon {
    margin-left: 0.5rem;
    cursor: pointer;
  }

  @media (min-width: 800px) {
    .no-web {
      display: none !important;
    }

    .no-mobile {
      display: flex !important;
    }
  }

  @media (max-width: 800px) {
    .no-web {
      display: flex !important;
    }

    .no-mobile {
      display: none !important;
    }

    .row-2 {
      display: flex;
      justify-content: center;
      width: 100%;
    }
  }
`;
export default MatchPage;
