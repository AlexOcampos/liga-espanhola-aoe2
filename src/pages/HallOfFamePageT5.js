import React from "react";
import styled from "styled-components";
import { divisionsT5 } from "../utils/constants";

const HallOfFamePageT5 = () => {
  return (
    <Wrapper>
      <h2 className="special-title">Hall of fame T5</h2>
      {divisionsT5.map((division) => {
        return (
          <article key={`division-halloffame-${division.id}`}>
            <div className="title">
              <h4>{division.name}</h4>
              <div className="underline"></div>
            </div>

            {division.champion ? (
              <div className="division-wrapper">
                <img
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/champion_icon.png"
                  alt={division.name}
                  className="champ-icon"
                />
                <span>{division.champion}</span>
              </div>
            ) : (
              ""
            )}
            {division.promotions ? (
              <div className="division-wrapper">
                <img
                  src={division.playoffPromotionIcon}
                  alt={division.playoffPromotionName}
                  className="playoff-icon"
                />
                <span>{division.promotions.join(", ")}</span>
              </div>
            ) : (
              ""
            )}
            {division.relegations ? (
              <div className="division-wrapper">
                <img
                  src={division.playoffRelegationIcon}
                  alt={division.playoffRelegationName}
                  className="playoff-icon"
                />
                <span>{division.relegations.join(", ")}</span>
              </div>
            ) : (
              ""
            )}
          </article>
        );
      })}
    </Wrapper>
  );
};

const Wrapper = styled.section`
  display: flex;
  flex-direction: column;

  article {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: flex-start;
    margin: 1rem;
  }

  .champ-icon {
    width: 2rem;
    margin-right: 1rem;
  }
  .playoff-icon {
    width: 5rem;
  }

  .division-wrapper {
    margin: 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 5rem;
  }
`;
export default HallOfFamePageT5;
