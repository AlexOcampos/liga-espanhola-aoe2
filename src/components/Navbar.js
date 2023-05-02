import React, { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { FiMenu } from "react-icons/fi";
import styled from "styled-components";
import {
  links,
  discordUrl,
  twitterUrl,
  login_url_discord,
  redirect_login_url,
} from "../utils/constants";
import { useNavContext } from "../context/nav_context";

const Nav = () => {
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
    accessToken,
  } = useNavContext();
  const [userInfo, setUserInfo] = useState(user);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const password = params.get("password");
    var passwordLS = localStorage.getItem("user");
    if (
      (password && password === "t7") ||
      (passwordLS && passwordLS === "t7")
    ) {
      console.log("Bienvenido al area de pruebas");
    } else {
    }
  }, []);

  useEffect(() => {
    if (activePage === -1) {
      setTimeout(function() {
        const url = links.filter((link) => link.url === location.pathname);

        let activePageUrl = -1;
        if (url && url.length > 0) {
          activePageUrl = url[0].id;
        }

        setActivePage(activePageUrl);
      }, 200);
    }
    // eslint-disable-next-line
  }, []);

  useEffect(async () => {
    if (!userInfo) {
      var userDetails = localStorage.getItem("user");

      if (!userDetails) {
        /* console.log(`Navbar :: Refresh user`); */
        await refreshUser();
        /* console.log(`Navbar :: My user - refreshed:`);
        console.log(userDetails); */
      } else {
        setUser(userDetails);
        /* console.log(`Navbar :: My user:`);
        console.log(userDetails);
        console.log(user); */
        setUserInfo(JSON.parse(userDetails));
      }
    }
  }, []);

  useEffect(async () => {
    await refreshUser();
  }, [accessToken]);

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

  return (
    <NavBar style={{ display: `${isNavbarOpen ? "flex" : "none"}` }}>
      <div className="nav-header">
        <Link to="/">
          <img
            src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/lea_t7.png"
            alt="Liga Española"
          />
        </Link>
      </div>
      <ul className="nav-links">
        {links.map((link) => {
          const { id, text, url } = link;
          return (
            <li key={id}>
              <Link
                to={url}
                className={`${activePage === id ? "active" : null}`}
                onClick={() => setActivePage(id)}
              >
                {text}
              </Link>
            </li>
          );
        })}
        {userInfo && userInfo.isAdmin ? (
          <li>
            <Link to="/admin">Admin</Link>
          </li>
        ) : (
          ""
        )}
      </ul>
      <div className="other-options">
        <Social>
          {!userInfo ? (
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
            <UserLogged>
              <Link to="profile">
                <img src={userInfo.discordAvatarURL} alt={userInfo.username} />
                <span>
                  {userInfo.username}
                  {userInfo.isAdmin ? " (admin)" : ""}
                </span>
              </Link>
            </UserLogged>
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
  margin-top: 0.5rem;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  .nav-header {
    display: flex;
    align-items: center;

    img {
      width: 80px;
      margin: 0;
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
      color: var(--clr-grey-2);
      font-size: 1.1rem;
      text-transform: uppercase;
      letter-spacing: var(--spacing);
      padding: 0.5rem;
      &:hover {
        border-bottom: 2px solid var(--clr-primary);
      }
    }
  }

  .other-options {
    display: flex;
    flex-direction: row;
  }

  .nav-toggle {
    display: none; // Hide on big screens
    background: transparent;
    border: transparent;
    color: var(--clr-primary-dark-1);
    cursor: pointer;
    svg {
      font-size: 2rem;
    }
  }

  .active {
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

const Social = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  .log-in-btn {
    font-family: "Raleway";
    cursor: pointer;
    height: 1.8rem;
    padding-left: 0.4rem;
    padding-right: 0.4rem;
    padding-top: 0;
    padding-bottom: 0;

    display: flex;
    justify-content: center;
    align-items: center;
    background-color: var(--clr-grey-1);
    border: 1px solid var(--clr-discord);
    color: var(--clr-discord);

    img {
      margin: 0;
      height: 1.5rem;
      width: 1.5rem;
    }
  }

  .log-in-btn:hover {
    background-color: var(--clr-discord-hover-light);
  }
  .rrss {
    width: 2rem;
    height: 2rem;
    cursor: pointer;
    margin: 0.5rem;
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
  border: 1px solid var(--clr-discord);
  border-radius: 1rem;
  padding: 0.1rem;
  transition: 0.5s;
  cursor: pointer;

  a {
    display: flex;
    justify-content: center;
    align-items: center;
  }

  img {
    width: 2.5rem;
    border-radius: 1rem;
    margin-right: 0.3rem;
  }
  span {
    font-size: 0.7rem;
    margin-right: 0.2rem;
  }

  :hover {
    background-color: var(--clr-discord-hover-light);
  }
  a:hover {
    color: var(--clr-black);
  }
`;

export default Nav;
