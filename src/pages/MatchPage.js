import React from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";

const MatchPage = () => {
  const { matchId } = useParams();

  return <Wrapper></Wrapper>;
};

const Wrapper = styled.div``;
export default MatchPage;
