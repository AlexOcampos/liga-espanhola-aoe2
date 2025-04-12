import React from "react";
import styled from "styled-components";

const Aoe2Links = ({ player }) => (
  <Aoe2LinksWrapper>
    <div className="info-user">
      <img
        src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2net.png"
        alt=""
      />
      <a
        href={`https://aoe2.net/#aoe2de-profile-${player.aoe2ProfileId}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        AoE2.net
      </a>
    </div>
    <div className="info-user">
      <img
        src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2insights.webp"
        alt=""
      />
      <a
        href={`https://www.aoe2insights.com/user/${player.aoe2ProfileId}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        aoe2insights
      </a>
    </div>
    <div className="info-user">
      <img
        src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2_gg.svg"
        alt=""
      />
      <a
        href={`https://aoe2.gg/profile/${player.aoe2ProfileId}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        aoe2.gg
      </a>
    </div>
    <div className="info-user">
      <img
        src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/smurf.svg"
        alt=""
      />
      <a
        href={`https://smurf.new-chapter.eu/check_player?player_id=${player.aoe2ProfileId}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        smurfdatabase
      </a>
    </div>
  </Aoe2LinksWrapper>
);

const Aoe2LinksWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;

  .info-user {
    display: flex;
    align-items: center;
    margin: 1rem;
    font-size: 10px;

    img {
      width: 1.2rem;
    }
    a {
      margin-left: 0.3rem;
    }
  }
`;

export default Aoe2Links;
