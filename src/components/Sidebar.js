import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useNavContext } from "../context/nav_context";

import { TfiClose } from "react-icons/tfi";

import { links } from "../utils/constants";
import styled from "styled-components";

const Sidebar = () => {
  const twitterUrl = "https://twitter.com/Aoe2ESP";
  const discordUrl = "https://discord.gg/ZXkABxKFq5";
  const { isSidebarOpen, closeSidebar, user } = useNavContext();
  const [userInfo, setUserInfo] = useState(user);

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
    <SidebarContainer>
      <aside
        className={`${isSidebarOpen ? "sidebar show-sidebar" : "sidebar"}`}
      >
        <div className="sidebar-header">
          <img
            src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/lea_t9.png"
            alt="Liga Española"
          />
          <div className="close-icon" onClick={closeSidebar}>
            <TfiClose />
          </div>
        </div>
        <ul className="links">
          {links.map(({ id, text, url }) => {
            return (
              <li key={id}>
                <Link to={url} onClick={closeSidebar}>
                  {text}
                </Link>
              </li>
            );
          })}
          {userInfo && (userInfo.isAdmin || userInfo.isModerator) ? (
            <li>
              <Link to="/admin" onClick={closeSidebar}>
                Admin
              </Link>
            </li>
          ) : (
            ""
          )}
        </ul>
        <div className="social">
          <img
            src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/twitter.jpg"
            alt="twitter"
            onClick={() => window.open(twitterUrl, "_blank")}
          />
          <img
            src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/discord_color.jpg"
            alt="discord"
            onClick={() => window.open(discordUrl, "_blank")}
          />
        </div>
      </aside>
      <div
        className={`${
          isSidebarOpen ? "background" : "background hide-background"
        }`}
        onClick={closeSidebar}
      ></div>
    </SidebarContainer>
  );
};

const SidebarContainer = styled.div`
  text-align: center;
  width: 100%;
  height: 100%;

  .background {
    background-color: var(--black-transparency);
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }

  .hide-background {
    display: none;
  }

  .sidebar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.5rem;
    img {
      width: 175px;
      margin-left: -15px;
    }
  }
  .close-icon {
    width: 100%;
    z-index: 10;
    color: var(--clr-black);
    display: flex;
    justify-content: flex-end;
    cursor: pointer;

    *:hover {
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% {
        transform: scale(0.95);
        box-shadow: 0 0 0 0 rgba(0, 0, 0, 0.7);
      }

      70% {
        transform: scale(1);
        box-shadow: 0 0 0 10px rgba(0, 0, 0, 0);
      }

      100% {
        transform: scale(0.95);
        box-shadow: 0 0 0 0 rgba(0, 0, 0, 0);
      }
    }
  }

  .logo {
    justify-self: center;
    height: 45px;
  }
  .links {
    margin-bottom: 2rem;
  }
  .links a {
    display: block;
    text-align: left;
    font-size: 2rem;
    text-transform: capitalize;
    padding: 1.5rem 1.5rem;
    color: var(--clr-black);
    transition: var(--transition);
    letter-spacing: 0.2rem;
  }

  .links a:hover {
    padding: 1rem 1.5rem;
    padding-left: 2rem;
    background: var(--clr-grey-10);
    color: var(--clr-grey-2);
  }

  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    width: 50%;
    height: 100%;
    background: var(--clr-white);
    transition: var(--transition);
    transform: translate(-100%);
    z-index: -1;
  }
  @media (max-width: 992px) {
    .sidebar {
      width: 100%;
    }
  }

  .show-sidebar {
    transform: translate(0);
    z-index: 999;
  }
  .cart-btn-wrapper {
    margin: 2rem auto;
  }
  /* @media screen and (min-width: 992px) {
    .sidebar {
      display: none;
    }
  } */

  .social img {
    width: 2rem;
    cursor: pointer;
    margin: 0.5rem;
  }
`;

export default Sidebar;
