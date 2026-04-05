import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useLocation, Link } from "react-router-dom";
import { FiMenu } from "react-icons/fi";
import styled from "styled-components";
import {
  links,
  discordUrl,
  twitterUrl,
  login_url_discord,
  redirect_login_url,
  api_v3_list_of_players,
  api_v3_register,
  randomAvatar,
} from "../utils/constants";
import { useNavContext } from "../context/nav_context";
import { MdErrorOutline } from "react-icons/md";
import { TfiSearch, TfiClose } from "react-icons/tfi";
import { Loading } from "../components";
import { ImageWithFallback } from "../components/match";

const Nav = () => {
  const inputRef = useRef(null);

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState();

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const [loadPlayersInProgress, setLoadPlayersInProgress] = useState(false);
  const [loadPlayersError, setLoadPlayersError] = useState(false);
  const [players, setPlayers] = useState();
  const [filteredPlayers, setFilteredPlayers] = useState([]);

  const location = useLocation();
  const url = links.filter((link) => link.url === location.pathname);

  var url_login = new URL(login_url_discord);
  var search_params = url_login.searchParams;
  search_params.append("redirect_uri", redirect_login_url);
  url_login.search = search_params.toString();
  const url_for_login_discord = url_login.toString();

  let activePageUrl = -1;
  if (url && url.length > 0) {
    activePageUrl = url[0].id;
  }

  const [activePage, setActivePage] = useState(activePageUrl);

  const {
    openSidebar,
    isNavbarOpen,
    user,
    refreshUser,
    setUser,
    setAuthTokens,
  } = useNavContext();
  const [userInfo, setUserInfo] = useState(user);

  useEffect(() => {
    const fetchData = async () => {
      if (activePage === -1) {
        await new Promise((resolve) => setTimeout(resolve, 200));

        const url = links.find((link) => link.url === location.pathname);

        if (url) {
          setActivePage(url.id);
        }
      }
    };

    fetchData();

    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    async function fetchData() {
      if (!userInfo) {
        var userDetails = localStorage.getItem("user");

        if (!userDetails) {
          await refreshUser();
        } else {
          setUser(userDetails);
          setUserInfo(JSON.parse(userDetails));
        }
      }
    }

    fetchData();
    // eslint-disable-next-line
  }, []);

  /* useEffect(() => {
    const fetchData = async () => {
      console.log("Navbar :: accessToken updated");
      await refreshUser();
      console.log("Navbar :: accessToken updated - refreshUser completed");
    };

    fetchData();
  }, [accessToken]); */

  useEffect(() => {
    if (user) {
      let userDetails = user;

      if (typeof userDetails === "string") {
        userDetails = JSON.parse(user);
      }

      /* console.log(`Navbar :: user updated`);
      console.log(user); */
      setUserInfo(userDetails);
    }
  }, [user]);

  useEffect(() => {
    if (location.pathname.includes("/tournament/register-ok")) {
      console.log("Ignore code in url. Registering user from the page");
      return;
    }

    const params = new URLSearchParams(location.search);
    console.log(`Let's save the code: ${params.get("code")}`); // debug
    setCode(params.get("code"));

    if (!params.get("code")) {
      setError("");
      setLoading(false);
    }
  }, [location.search, location.pathname]);

  useEffect(() => {
    async function fetchData(code) {
      if (code && code.length > 0) {
        setLoading(true);
        setError(false);

        // Append "code" to register URL
        /* var new_url = new URL(api_v3_login_register());
        let params = new URLSearchParams(new_url.search);
        params.set("code", code);
        params.set("redirectUri", redirect_login_url);
        new_url.search = params.toString();
        var url_login = new_url.toString(); */
        var url_login = api_v3_register(code, redirect_login_url);

        // Login Player
        try {
          // const response = await axios.get(url_login);
          const response = await axios.post(url_login);
          //console.log(response);
          if (response.status === 200) {
            //console.log(response.data); // DEBUG
            setAuthTokens(
              response.data.access_token,
              response.data.access_token
            );
            setLoading(false);
          }
        } catch (error) {
          if (error.response.status > 500) {
            setError(
              `Se ha producido un error en el login (code=${4}). Por favor, inténtalo de nuevo.`
            );
          } else if (error.response.status === 409) {
            setError("");
            setLoading(false);
          } else {
            setError(
              `Se ha producido un inesperado (code=UNKNOW). Por favor, inténtalo de nuevo.`
            );
          }
          setLoading(false);
        }
      }
    }
    fetchData(code);
    // eslint-disable-next-line
  }, [code]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      // Comprueba si la tecla presionada es ESC
      if (event.keyCode === 27) {
        setIsSearchFocused(false);
        if (inputRef.current) inputRef.current.blur();
      }
    };

    // Añade el eventListener al montar
    document.addEventListener("keydown", handleKeyDown);

    // Limpieza: quita el eventListener al desmontar
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const fetchPlayers = async () => {
      setLoadPlayersInProgress(true);
      try {
        const response = await axios.get(api_v3_list_of_players());
        if (response.status === 200) {
          setPlayers(response.data);
          setLoadPlayersInProgress(false);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setLoadPlayersInProgress(false);
          setLoadPlayersError(true);
          return false;
        }
      } catch (error) {
        console.error("Error fetching players:", error);
        setLoadPlayersInProgress(false);
        setLoadPlayersError(true);
      }
    };

    // Load players
    if (isSearchFocused && !players) {
      fetchPlayers();
    }

    // Clean input
    setSearchValue("");
    setFilteredPlayers([]);

    // Deactivate general overflow when SearchBox is open
    if (isSearchFocused) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    // Opcionalmente, puedes limpiar el efecto al desmontar el componente o cuando el componente se vuelva a renderizar con diferentes valores
    return () => {
      document.body.style.overflow = "";
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSearchFocused]);

  useEffect(() => {
    if (players && searchValue) {
      const filtered = players.filter((player) => {
        return (
          player.playerId.includes(searchValue) ||
          player.username.toLowerCase().includes(searchValue.toLowerCase()) ||
          player.discordUsername
            .toLowerCase()
            .includes(searchValue.toLowerCase())
        );
      });
      setFilteredPlayers(filtered);
    }
  }, [searchValue, players]);

  const handleSearchClick = () => {
    setIsSearchFocused(true);
  };

  return (
    <NavBar style={{ display: `${isNavbarOpen ? "flex" : "none"}` }}>
      <div className="nav-header">
        <img
          src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/lea_t9.png"
          alt="Liga Española"
          onClick={openSidebar}
        />
      </div>
      <Search>
        <TfiSearch onClick={handleSearchClick} />
        <input
          ref={inputRef}
          type="text"
          placeholder="Buscar"
          name="Buscar"
          value={searchValue}
          onChange={(event) => setSearchValue(event.target.value)}
          onFocus={() => setIsSearchFocused(true)}
          //onBlur={() => setIsSearchFocused(false)}
        />
        <SearchBox className={isSearchFocused ? "show-background" : ""}>
          <div className="close-icon" onClick={() => setIsSearchFocused(false)}>
            <TfiClose />
          </div>
          {loadPlayersInProgress ? <Loading /> : ""}
          {loadPlayersError && (
            <p>Ha ocurrido un error en la búsqueda. Recargue la página</p>
          )}
          {!loadPlayersInProgress && !loadPlayersError ? (
            <div className="results">
              {(!filteredPlayers || filteredPlayers.length === 0) && (
                <p>Empieza a escribir para buscar jugadores</p>
              )}
              {filteredPlayers.length > 0 && (
                <p style={{ background: "linear-gradient(90deg, var(--clr-violet), var(--clr-primary))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontWeight: 700, fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>
                  Jugadores encontrados
                </p>
              )}
              {filteredPlayers && (
                <ul className="results-list" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                  {filteredPlayers.map((player) => (
                    <ItemSearch key={`players-${player.playerId}`}>
                      <Link
                        to={`/player/${player.playerId}`}
                        onClick={() => setIsSearchFocused(false)}
                      >
                        <PlayerIcon>
                          <ImageWithFallback
                            src={player.discordAvatarURL || randomAvatar()}
                            alt={player.username}
                            fallbackSrc={randomAvatar()}
                          />
                        </PlayerIcon>
                        <span>{player.username}</span>
                        <span
                          style={{
                            fontStyle: "italic",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            fontSize: "0.8rem",
                          }}
                        >
                          <img
                            src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/discord.png"
                            alt="discord"
                            style={{
                              width: "1.2rem",
                              marginLeft: "1rem",
                              marginRight: "0.5rem",
                            }}
                          />
                          {player.discordUsername.replace("#0", "")}
                        </span>
                      </Link>
                    </ItemSearch>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            ""
          )}
        </SearchBox>
        <SearchBackground
          className={isSearchFocused ? "show-background" : ""}
        />
      </Search>
      <div className="other-options">
        <Social>
          {/* Login loading */}
          {loading ? (
            <div className="container">
              <div
                className="loading"
                style={{ width: "2rem", height: "2rem", margin: "0" }}
              >
                <div className="lds-dual-ring"></div>
              </div>
            </div>
          ) : (
            ""
          )}
          {/* Login error */}
          {!userInfo && error ? (
            <ErrorContainer>
              <MdErrorOutline title={error} />
            </ErrorContainer>
          ) : (
            ""
          )}

          {/* Login button */}
          {!userInfo && !loading ? (
            <button
              className="log-in-btn"
              onClick={() => window.open(url_for_login_discord, "_self")}
            >
              <img
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/discord_2.png"
                alt="discord log in"
              />
              Iniciar sesión
            </button>
          ) : (
            ""
          )}

          {/* Link profile */}
          {userInfo && !loading ? (
            <UserLogged>
              <Link to="profile">
                <img src={userInfo.discordAvatarURL} alt={userInfo.username} />

                <span className="usernameHeader">
                  {userInfo.username}
                  {userInfo.isAdmin ? " (admin)" : ""}
                  {!userInfo.isAdmin && userInfo.isModerator ? " (mod)" : ""}
                </span>
              </Link>
            </UserLogged>
          ) : (
            ""
          )}
          <img
            className="rrss"
            src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/twitter.jpg"
            alt="twitter"
            onClick={() => window.open(twitterUrl, "_blank")}
          />
          <img
            className="rrss"
            src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/discord_color.jpg"
            alt="discord"
            onClick={() => window.open(discordUrl, "_blank")}
          />
        </Social>
        <button type="button" className="nav-toggle" onClick={openSidebar}>
          <FiMenu />
        </button>
      </div>
    </NavBar>
  );
};

const NavBar = styled.header`
  padding-left: 4rem;
  padding-right: 4rem;
  padding-top: 0.6rem;
  padding-bottom: 0.6rem;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  position: sticky;
  top: 0;
  z-index: 99;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  background: rgba(10, 5, 20, 0.75);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);

  .nav-header {
    display: flex;
    align-items: center;
    width: 30%;

    img {
      width: 80px;
      margin: 0;
      cursor: pointer;
      transition: transform 0.3s ease;
    }
    img:hover {
      transform: scale(1.05);
    }
  }

  .nav-links {
    display: flex;
    justify-content: center;
    align-items: center;
    li {
      margin: 0 0.5rem;
      list-style: none;
    }
    a {
      color: rgba(255,255,255,0.7);
      font-size: 1rem;
      text-transform: uppercase;
      letter-spacing: var(--spacing);
      padding: 0.5rem;
      transition: color 0.2s ease;
      &:hover {
        color: var(--clr-white);
        border-bottom: 2px solid var(--clr-primary);
      }
    }
  }

  .other-options {
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
    align-items: center;
    width: 30%;
    gap: 0.5rem;
  }

  .nav-toggle {
    display: none;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 8px;
    color: var(--clr-white);
    cursor: pointer;
    padding: 0.3rem 0.5rem;
    svg {
      font-size: 1.6rem;
    }
  }

  .active {
    color: var(--clr-white) !important;
    border-bottom: 2px solid var(--clr-primary);
    padding-bottom: 0.5rem;
    font-weight: bold;
  }

  @media (max-width: 992px) {
    padding-left: 1.2rem;
    padding-right: 1.2rem;
    .nav-links {
      display: none;
    }
    .nav-toggle {
      margin-left: 0.5rem;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }
`;

const Search = styled.div`
  display: flex;
  align-items: center;
  color: var(--clr-white);
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  padding-left: 1rem;
  height: 2.6rem;
  width: 30%;
  backdrop-filter: blur(8px);
  transition: border-color 0.3s ease, box-shadow 0.3s ease;

  &:focus-within {
    border-color: rgba(255, 255, 255, 0.3);
    box-shadow: 0 0 0 3px rgba(123, 97, 255, 0.2);
  }

  input,
  svg {
    z-index: 101;
    position: relative;
  }

  svg {
    background: transparent;
    opacity: 0.7;
  }

  input {
    margin-left: 0.5rem;
    background: transparent;
    color: var(--clr-white);
    border: none;
    height: 100%;
    width: 100%;
    &::placeholder {
      color: rgba(255,255,255,0.4);
    }
    &:focus {
      outline: none;
    }
  }

  .show-background {
    display: block;
  }
  .show-background {
    display: flex;
  }
`;

const SearchBox = styled.div`
  color: var(--clr-white);
  border-radius: 24px;
  overflow: hidden;
  z-index: 200;

  position: fixed;
  top: 5rem;
  left: 50%;
  transform: translateX(-50%);
  width: 80vw;
  max-height: 75vh;
  overflow-y: auto;

  background: rgba(12, 6, 28, 0.95);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(123, 97, 255, 0.15);

  display: none;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  padding: 1.5rem 2rem 2rem;

  &.show-background {
    display: flex;
    animation: searchReveal 0.25s ease forwards;
  }

  @keyframes searchReveal {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(-12px) scale(0.97);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0) scale(1);
    }
  }

  p {
    color: rgba(255,255,255,0.5);
    font-size: 0.9rem;
    margin: 1rem 0;
  }

  .results {
    display: flex;
    flex-direction: column;
    width: 100%;
  }

  .results-list {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    width: 100%;
    gap: 0.25rem;
  }

  .close-icon {
    width: 100%;
    z-index: 10;
    color: rgba(255,255,255,0.5);
    display: flex;
    justify-content: flex-end;
    cursor: pointer;
    margin-bottom: 0.5rem;

    svg {
      font-size: 1.2rem;
      transition: color 0.2s ease, transform 0.2s ease;
    }

    svg:hover {
      color: var(--clr-white);
      transform: rotate(90deg);
    }
  }

  @media (max-width: 900px) {
    width: 92vw;
    .results-list {
      grid-template-columns: repeat(2, 1fr);
    }
  }
`;

const ItemSearch = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  border-radius: 12px;
  overflow: hidden;
  transition: background 0.2s ease;

  &:hover {
    background: rgba(255,255,255,0.06);
  }

  > * {
    width: 100%;
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 1rem;
    padding: 0.7rem 1rem;
    text-decoration: none;
    color: var(--clr-white);

    span:first-of-type {
      font-weight: 600;
      font-size: 0.95rem;
    }
  }
`;

const PlayerIcon = styled.div`
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.15);
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  width: 2.8rem;
  height: 2.8rem;
  overflow: hidden;

  img {
    border-radius: 50%;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const SearchBackground = styled.div`
  background-color: rgba(0, 0, 0, 0.8);

  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 199;
  display: none;
`;

const Social = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.4rem;

  .log-in-btn {
    font-family: "Raleway";
    cursor: pointer;
    height: 2.2rem;
    padding-left: 1rem;
    padding-right: 1rem;
    padding-top: 0;
    padding-bottom: 0;
    border-radius: 999px;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.4rem;
    background: linear-gradient(135deg, #5865f2 0%, #404eed 100%);
    border: none;
    color: #fff;
    font-weight: 600;
    font-size: 0.85rem;
    transition: opacity 0.2s ease, transform 0.2s ease;
    box-shadow: 0 4px 12px rgba(88, 101, 242, 0.4);

    img {
      margin: 0;
      height: 1.2rem;
      width: 1.2rem;
    }
  }

  .log-in-btn:hover {
    opacity: 0.85;
    transform: translateY(-1px);
  }

  .rrss {
    width: 2rem;
    height: 2rem;
    cursor: pointer;
    margin: 0.3rem;
    border-radius: 8px;
    transition: transform 0.2s ease, opacity 0.2s ease;
    opacity: 0.8;
  }

  .rrss:hover {
    transform: translateY(-2px);
    opacity: 1;
  }

  @media (max-width: 992px) {
    .rrss {
      display: none;
    }
  }
`;

const UserLogged = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  padding: 0.25rem 0.8rem 0.25rem 0.25rem;
  transition: background 0.25s ease, transform 0.2s ease;
  cursor: pointer;

  a {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.5rem;
  }

  img {
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    object-fit: cover;
    border: 1px solid rgba(255,255,255,0.2);
  }

  span {
    font-size: 0.8rem;
    font-weight: 500;
    color: rgba(255,255,255,0.85);
    margin-right: 0.2rem;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.12);
    transform: translateY(-1px);
  }

  a:hover {
    color: var(--clr-white);
  }

  @media (max-width: 800px) {
    .usernameHeader {
      display: none !important;
    }
  }
`;

const ErrorContainer = styled.div`
  width: 2rem;
  height: 2rem;
  color: var(--clr-red);
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;

  * {
    width: 60%;
    height: 60%;
  }
`;

export default Nav;
