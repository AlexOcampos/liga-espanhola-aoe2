import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import {
  api_v3_get_division_by_id,
  api_v3_get_classification,
  api_v3_get_tournament_by_id,
} from "../utils/constants";
import { ListView, PlayoffsView, DivisionsList } from "../components";
import { Link } from "react-router-dom";

// URL: /division/:divisionId/group/:groupId
const DivisionPage = () => {
  const { divisionId, groupId } = useParams();
  const [isRegularLeague, setIsRegularLeague] = useState(true);
  const [showDivisions, setShowDivisions] = useState(false);

  const [divisionsInProgress, setDivisionsInProgress] = useState(true);
  const [divisionsError, setDivisionsError] = useState(false);
  const [division, setDivision] = useState([]);
  const [groupInfo, setGroupInfo] = useState([]);
  const [tournamentId, setTournamentId] = useState();
  const [tournamentName, setTournamentName] = useState("");

  const [classificationInProgress, setClassificationInProgress] =
    useState(false);
  const [classificationError, setClassificationError] = useState(false);
  const [classification, setClassification] = useState();

  const [divisionsCompleted, setDivisionsCompleted] = useState(false);
  const [divisions, setDivisions] = useState([]);

  useEffect(() => {
    const loadDivisions = async () => {
      const url = api_v3_get_tournament_by_id(tournamentId);

      try {
        setDivisionsInProgress(true);
        const response = await axios.get(url);
        if (response.status === 200) {
          const divs = response.data.divisions.sort((a, b) =>
            a.sequence > b.sequence ? 1 : -1
          );
          setDivisions(divs);
          if (response.data.name) setTournamentName(response.data.name);
          setDivisionsInProgress(false);
          setDivisionsError(false);
          setDivisionsCompleted(true);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setDivisionsInProgress(false);
          setDivisionsError(true);
          return false;
        }
      } catch (error) {
        setDivisionsInProgress(false);
        setDivisionsError(true);
        return false;
      }
    };

    if (tournamentId) loadDivisions();
  }, [tournamentId]);

  useEffect(() => {
    const loadDivisionDetails = async (divisionId, groupId) => {
      const url = api_v3_get_division_by_id(divisionId, groupId);

      try {
        setDivisionsInProgress(true);
        const response = await axios.get(url);
        if (response.status === 200) {
          const divInfo = response.data;
          setTournamentId(divInfo.tournamentId);
          setDivision(divInfo);
          console.log(divInfo);
          setDivisionsInProgress(false);
          setDivisionsError(false);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setDivisionsInProgress(false);
          setDivisionsError(true);
          return false;
        }
      } catch (error) {
        setDivisionsInProgress(false);
        setDivisionsError(true);
        return false;
      }
    };

    const loadClassification = async (divisionId, groupId) => {
      const url = api_v3_get_classification(divisionId, groupId);

      try {
        setClassificationInProgress(true);
        const response = await axios.get(url);
        if (response.status === 200) {
          const classification = response.data;

          setClassification(classification);
          setClassificationInProgress(false);
          setClassificationError(false);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setClassificationInProgress(false);
          setClassificationError(true);
          return false;
        }
      } catch (error) {
        setClassificationInProgress(false);
        setClassificationError(true);
        return false;
      }
    };

    if (divisionId && groupId) {
      loadDivisionDetails(divisionId, groupId);
      loadClassification(divisionId, groupId);
    }
  }, [divisionId, groupId]);

  useEffect(() => {
    if (division && division.groups && groupId && divisionId) {
      const group = division.groups.find((group) => group.groupId === groupId);
      if (group) {
        setGroupInfo(group);
      }
    }
  }, [division, groupId, divisionId]);

  if (classificationInProgress || divisionsInProgress) {
    return (
      <Wrapper>
        <div className="loading">
          <div className="lds-dual-ring"></div>
        </div>
      </Wrapper>
    );
  }

  if (classificationError || divisionsError) {
    return (
      <main>
        <Wrapper className="page section section-center">
          <div className="error">
            Error cargando los datos de la clasificación.
          </div>
        </Wrapper>
      </main>
    );
  }

  return (
    <Wrapper>
      <article>
        <p className="breadcrumb">
          <span>{tournamentName || "Cargando..."}</span>
          <span className="separator">&gt;</span>
          <span
            onClick={() => setShowDivisions(!showDivisions)}
            className="div-name gradient-text"
            style={{ fontWeight: "bold", fontSize: "1.2rem" }}
          >
            {division.name}
          </span>
          <span className="separator">&gt;</span>
          <span>{groupInfo.name}</span>
        </p>
        {showDivisions ? (
          <div className="list-of-divisions">
            {divisionsCompleted && !divisionsError && !divisionsInProgress ? (
              <DivisionsList divisions={divisions} />
            ) : (
              ""
            )}
          </div>
        ) : (
          ""
        )}
        <GroupInfo>
          <div className="groups-list">
            {isRegularLeague
              ? division.groups.map((group) => {
                  return (
                    <div
                      key={group.groupId}
                      className={`group-sel ${
                        group.groupId === groupId ? "selected" : ""
                      }`}
                    >
                      <Link
                        to={`/division/${division.divisionId}/group/${group.groupId}`}
                      >
                        {group.name}
                      </Link>
                    </div>
                  );
                })
              : ""}
          </div>
          <div className="phase-selector">
            <div
              className={`group-sel ${isRegularLeague ? "selected" : ""}`}
              onClick={() => setIsRegularLeague(true)}
            >
              Liga
            </div>{" "}
            {/* <div
              className={`group-sel ${!isRegularLeague ? "selected" : ""}`}
              onClick={() => setIsRegularLeague(false)}
            >
              Playoffs
            </div> */}
          </div>
        </GroupInfo>

        {isRegularLeague ? <ListView classification={classification} /> : ""}
        {!isRegularLeague ? "Aún no hay playoffs definidos" : ""}

        {/* {isRegularLeague ? {<ListView group={groupInfo} />}  : ""} */}
        {/* !isRegularLeague ? <PlayoffsView playoffs={playoffsInfo} /> : "" */}
      </article>

      <img
        className="background"
        src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/bannerE.png"
        alt="background 1"
      />
    </Wrapper>
  );
};

const Wrapper = styled.section`
  padding: 2rem;

  article {
    display: flex;
  }

  .div-name {
    cursor: pointer;
  }

  .background {
    width: 100%;
    position: absolute;
    z-index: -10;
    top: var(--header-height);
    right: 0;
    opacity: 0.5;
  }

  article {
    display: flex;
    justify-content: center;
    flex-direction: column;
    align-items: center;
  }

  .breadcrumb {
    display: flex;
    justify-content: flex-start;
    width: 100%;

    .separator {
      margin-left: 0.5rem;
      margin-right: 0.5rem;
    }
  }

  .error {
    margin: 3rem;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  @media (max-width: 600px) {
    .no-mobile {
      display: none;
    }
  }
`;

const GroupInfo = styled.div`
  width: 100%;
  display: flex;
  margin-bottom: 2rem;

  .groups-list {
    width: 70%;
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
  }

  .group-sel {
    border: 1px solid rgba(255,255,255,0.1);
    padding: 0.7rem;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    background: rgba(255,255,255,0.03);
    backdrop-filter: blur(5px);
    transition: all 0.3s ease;
    margin-right: 0.5rem;
    margin-bottom: 0.5rem;
  }

  .group-sel:hover {
    background: rgba(255,255,255,0.08);
    transform: translateY(-2px);
  }

  .selected {
    background: linear-gradient(135deg, var(--clr-violet) 0%, var(--clr-primary-light-4) 100%);
    color: var(--clr-white);
    border-color: transparent;
    box-shadow: 0 4px 15px rgba(123, 97, 255, 0.4);
    a {
      color: var(--clr-white);
      font-weight: bold;
    }
  }

  .phase-selector {
    width: 30%;
    display: flex;
    justify-content: flex-end;
  }

  @media (max-width: 550px) {
    .group-sel {
      padding: 0.4rem;
    }
  }
`;

export default DivisionPage;
