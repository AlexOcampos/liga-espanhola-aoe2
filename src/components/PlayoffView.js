import React from "react";
import styled from "styled-components";
import MatchSummary from "./MatchSummary";

const PlayoffView = ({
  section_name_1,
  section_name_2,
  section_name_3,
  section_name_4,
  section_description_1,
  section_description_2,
  section_description_3,
  section_description_4,
  matches,
  isAdmin,
}) => {
  const section_template = (title, description, matches) => {
    return (
      <WrapperSection>
        <h2 className="special-title">{title}</h2>
        {description ? <p>{description}</p> : ""}
        <div className="match-list">
          {matches.map((m) => {
            let parameters = m;
            parameters.id = m.match_id;
            return (
              <WrapperMatch key={`nextmatches-${m.match_id}`}>
                <h3>{m.match_title}</h3>
                <div className="line2">
                  <MatchSummary {...parameters} />
                  <div>
                    <img
                      src={`https://alexocampos.github.io/liga-espanhola-aoe2-static/playoffs/icons/${m.result_icon}`}
                      alt={m.result_description}
                    />
                  </div>
                  <div className="matchresult-description">
                    {m.result_description}
                  </div>
                </div>
              </WrapperMatch>
            );
          })}
        </div>
      </WrapperSection>
    );
  };

  /* if (isAdmin) {
    return <p>Bienvenido Admin</p>;
  } */

  return (
    <Wrapper>
      {section_name_1 && section_name_1.length
        ? section_template(
            section_name_1,
            section_description_1,
            matches.filter((m) => m.section_id === 1)
          )
        : ""}

      {section_name_2 && section_name_2.length
        ? section_template(
            section_name_2,
            section_description_2,
            matches.filter((m) => m.section_id === 2)
          )
        : ""}

      {section_name_3 && section_name_3.length
        ? section_template(
            section_name_3,
            section_description_3,
            matches.filter((m) => m.section_id === 3)
          )
        : ""}

      {section_name_4 && section_name_4.length
        ? section_template(
            section_name_4,
            section_description_4,
            matches.filter((m) => m.section_id === 4)
          )
        : ""}
    </Wrapper>
  );
};

const Wrapper = styled.section`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  width: 100%;

  h2.special-title {
    margin-bottom: 2rem;
  }
`;

const WrapperSection = styled.section`
  width: 100%;

  .match-list {
    display: flex;
    flex-wrap: wrap;
    width: 100%;
  }
`;

const WrapperMatch = styled.div`
  margin-left: 1.5rem;
  margin-right: 1.5rem;
  margin-top: 1rem;
  h3 {
    font-size: 1rem;
    text-decoration: solid underline;
    font-weight: normal;
    letter-spacing: 0;
  }

  .line2 {
    display: flex;
  }

  .matchresult-description {
    width: 4rem;
  }

  @media (max-width: 600px) {
    margin-left: 0rem;
    margin-right: 0rem;
    .line2 {
      flex-wrap: wrap;
    }

    .matchresult-description {
      width: 8rem;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }
`;

export default PlayoffView;
