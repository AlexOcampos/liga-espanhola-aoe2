import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import {
  group_detail_url,
  list_of_divisions_url,
  group_playoffs_url,
} from "../utils/constants";
import styled from "styled-components";
import { season_id } from "../utils/constants";
import { ListViewOld, PlayoffsView } from "../components";
import { Link } from "react-router-dom";

// URL: /tournament/{tournamentId}/team/new
const TeamsNewPage = () => {
  return <Wrapper></Wrapper>;
};

const Wrapper = styled.section`
  padding: 2rem;
`;

export default TeamsNewPage;
