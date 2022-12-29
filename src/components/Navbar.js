import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiMenu } from "react-icons/fi";
import styled from "styled-components";
import { links, discordUrl, twitterUrl } from "../utils/constants";
import { useNavContext } from "../context/nav_context";
import { useLocation } from "react-router-dom";

const Nav = () => {
  const location = useLocation();
  const url = links.filter((link) => link.url === location.pathname);

  let activePageUrl = -1;
  if (url && url.length > 0) {
    activePageUrl = url[0].id;
  }

  const [activePage, setActivePage] = useState(activePageUrl);
  const { openSidebar, isNavbarOpen, user, refreshUser } = useNavContext();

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

  useEffect(() => {
    console.log(`My user1: ${user}`);
    var userDetails = localStorage.getItem("user");

    if (!userDetails) {
      console.log(`Refresh user`);
      refreshUser();
    } else {
      console.log(`My user: ${JSON.stringify(userDetails)}`);
      console.log(userDetails);
    }
  }, []);

  return (
    <NavBar style={{ display: `${isNavbarOpen ? "flex" : "none"}` }}>
      <div className="nav-header">
        <Link to="/">
          <img
            src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/lea_loto_t6.png"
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
      </ul>
      <div className="other-options">
        <Social>
          <button className="log-in-btn">
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/discord_2.png"
              alt="discord log in"
            />
            Iniciar sesión
          </button>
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
  .log-in-btn {
    display: none !important;
  }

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

export default Nav;
