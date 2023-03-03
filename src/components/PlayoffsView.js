import React from "react";
import styled from "styled-components";
import { MatchSummary } from "../components";

const PlayoffsView = ({ playoffs }) => {
  console.log(playoffs);
  return (
    <Wrapper>
      Playoffs View component
      {playoffs.map((match) => {
        return (
          <MatchSummary key={`matchsummary-${match.matchId}`} {...match} />
        );
      })}
    </Wrapper>
  );
};

const Wrapper = styled.div`
  width: 100%;
`;

export default PlayoffsView;
