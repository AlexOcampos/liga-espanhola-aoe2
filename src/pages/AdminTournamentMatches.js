import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { useNavContext } from "../context/nav_context";
import {
  api_v3_get_tournament_by_id,
  api_v3_get_matches_by_tournament_by_states,
  MATCH_STATUS_PENDING_DATE,
  MATCH_STATUS_NOT_STARTED,
  MATCH_STATUS_FINISHED,
  MATCH_STATUS_REVIEWED,
} from "../utils/constants";
import { TfiAngleLeft } from "react-icons/tfi";
import { Loading, MatchSummary } from "../components";

const AdminTournamentMatches = () => {
  const { tournamentId } = useParams();
  const { user, accessToken } = useNavContext();

  const [divisionsInProgress, setDivisionsInProgress] = useState(false);
  const [divisionsError, setDivisionsError] = useState(false);
  const [divisions, setDivisions] = useState([]);

  const [matchesInProgress, setMatchesInProgress] = useState(false);
  const [matchesError, setMatchesError] = useState(false);
  const [matches, setMatches] = useState([]);
  const [filteredMatchesNoDate, setFilteredMatchesNoDate] = useState(0);
  const [filteredMatchesPendGame, setFilteredMatchesPendGame] = useState(0);
  const [filteredMatchesPendRev, setFilteredMatchesPendRev] = useState(0);
  const [filteredMatchesRev, setFilteredMatchesRev] = useState(0);
  const [filteredMatches, setFilteredMatches] = useState(0);

  const [selectedLeagueDay, setSelectedLeagueDay] = useState(1);
  const [selectedDivision, setSelectedDivision] = useState();
  const [selectedStat, setSelectedStat] = useState(0);

  const PEND_DATE = 0;
  const PEND_GAME = 1;
  const PEND_REV = 2;
  const REVIEW = 3;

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
          console.log(divs);
          setDivisions(divs);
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
    const loadMatches = async () => {
      setMatchesInProgress(true);
      const url = api_v3_get_matches_by_tournament_by_states(
        tournamentId,
        `${MATCH_STATUS_PENDING_DATE},${MATCH_STATUS_NOT_STARTED},${MATCH_STATUS_FINISHED},${MATCH_STATUS_REVIEWED}`
      );

      try {
        setMatchesInProgress(true);
        const response = await axios.get(url);
        if (response.status === 200) {
          const matches = response.data;

          setMatches(
            matches.filter(
              (match) =>
                match.playerAusername !== "DESCANSA" &&
                match.playerBusername !== "DESCANSA"
            )
          );
          setMatchesInProgress(false);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setMatchesInProgress(false);
          setMatchesError(true);
          return false;
        }
      } catch (error) {
        if (error.response && error.response.status === 404) {
          setMatchesError(false);
          setMatches([]);
          setMatchesInProgress(false);
          return true;
        } else {
          setMatchesInProgress(false);
          setMatchesError(true);
          return false;
        }
      }
    };
    if (tournamentId) {
      loadDivisions();
      loadMatches();
    }
  }, [tournamentId]);

  useEffect(() => {
    if (matches) {
      setFilteredMatchesNoDate(
        matches.filter(
          (match) =>
            match.status === MATCH_STATUS_PENDING_DATE &&
            match.divisionId === selectedDivision &&
            match.leagueDay === selectedLeagueDay
        ).length
      );
      setFilteredMatchesPendGame(
        matches.filter(
          (match) =>
            match.status === MATCH_STATUS_NOT_STARTED &&
            match.divisionId === selectedDivision &&
            match.leagueDay === selectedLeagueDay
        ).length
      );
      setFilteredMatchesPendRev(
        matches.filter(
          (match) =>
            match.status === MATCH_STATUS_FINISHED &&
            match.divisionId === selectedDivision &&
            match.leagueDay === selectedLeagueDay
        ).length
      );
      setFilteredMatchesRev(
        matches.filter(
          (match) =>
            match.status === MATCH_STATUS_REVIEWED &&
            match.divisionId === selectedDivision &&
            match.leagueDay === selectedLeagueDay
        ).length
      );

      if (selectedStat === PEND_DATE) {
        console.log("pend_date");
        console.log(
          matches.filter(
            (match) =>
              match.status === MATCH_STATUS_PENDING_DATE &&
              match.divisionId === selectedDivision &&
              match.leagueDay === selectedLeagueDay
          )
        );
        setFilteredMatches(
          matches.filter(
            (match) =>
              match.status === MATCH_STATUS_PENDING_DATE &&
              match.divisionId === selectedDivision &&
              match.leagueDay === selectedLeagueDay
          )
        );
      } else if (selectedStat === PEND_GAME) {
        setFilteredMatches(
          matches.filter(
            (match) =>
              match.status === MATCH_STATUS_NOT_STARTED &&
              match.divisionId === selectedDivision &&
              match.leagueDay === selectedLeagueDay
          )
        );
      } else if (selectedStat === PEND_REV) {
        setFilteredMatches(
          matches.filter(
            (match) =>
              match.status === MATCH_STATUS_FINISHED &&
              match.divisionId === selectedDivision &&
              match.leagueDay === selectedLeagueDay
          )
        );
      } else if (selectedStat === REVIEW) {
        setFilteredMatches(
          matches.filter(
            (match) =>
              match.status === MATCH_STATUS_REVIEWED &&
              match.divisionId === selectedDivision &&
              match.leagueDay === selectedLeagueDay
          )
        );
      } else {
        setFilteredMatches(
          matches.filter(
            (match) =>
              match.divisionId === selectedDivision &&
              match.leagueDay === selectedLeagueDay
          )
        );
      }
    }
  }, [matches, selectedDivision, selectedLeagueDay, selectedStat]);

  if (!user) {
    console.log(user);
    return (
      <Wrapper className="page section section-center">
        Debes iniciar sesión para acceder a esta página.
      </Wrapper>
    );
  }

  if (!user.isAdmin && !user.isModerator) {
    return (
      <Wrapper className="page section section-center">
        Lo siento majete pero estás intentando acceder a donde no debes.
      </Wrapper>
    );
  }

  if (divisionsInProgress || matchesInProgress) {
    return <Loading />;
  }

  if (divisionsError || matchesError) {
    return (
      <Wrapper>
        <div className="error">
          Ha ocurrido un error cargando las divisiones y los partidos
        </div>
      </Wrapper>
    );
  }

  if (!selectedDivision) {
    return (
      <Wrapper>
        <article>
          <div className="title">
            <h2>Admin Matches</h2>
            <div className="underline"></div>
          </div>
          <div className="other-options">
            <Link to="/admin/" className="btn">
              <TfiAngleLeft />
              Admin Home
            </Link>
          </div>
          <div
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              textAlign: "center",
              backgroundColor: "var(--clr-violet)",
            }}
          >
            SELECCIONA UNA DIVISIÓN
          </div>
          <Divisions>
            {divisions.map((division) => {
              return (
                <Division
                  key={division.divisionId}
                  onClick={() => setSelectedDivision(division.divisionId)}
                >
                  <img
                    src={division.image}
                    alt={division.name}
                    className={
                      selectedDivision === division.divisionId
                        ? "selected-division"
                        : ""
                    }
                  />
                </Division>
              );
            })}
          </Divisions>
        </article>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <article>
        <div className="title">
          <h2>Admin Matches</h2>
          <div className="underline"></div>
        </div>
        <div className="other-options">
          <Link to="/admin/" className="btn">
            <TfiAngleLeft />
            Admin Home
          </Link>
        </div>
        <Divisions>
          {divisions.map((division) => {
            return (
              <Division
                key={division.divisionId}
                onClick={() => setSelectedDivision(division.divisionId)}
              >
                <img
                  src={division.image}
                  alt={division.name}
                  className={
                    selectedDivision === division.divisionId
                      ? "selected-division"
                      : ""
                  }
                />
              </Division>
            );
          })}
        </Divisions>
        <LeagueDays>
          {[1, 2, 3, 4, 5, 6, 7].map((leagueDay) => {
            return (
              <div
                key={`leagueday-${leagueDay}`}
                className={`league-day-item ${
                  selectedLeagueDay === leagueDay
                    ? "league-day-item-selected"
                    : ""
                }`}
                onClick={() => setSelectedLeagueDay(leagueDay)}
              >
                Jornada {leagueDay}
              </div>
            );
          })}
        </LeagueDays>
      </article>
      <Stats>
        <div
          className={`stats-item ${
            selectedStat === -1 ? "stats-item-selected" : ""
          }`}
          onClick={() => setSelectedStat(-1)}
        >
          {
            matches.filter(
              (match) =>
                match.divisionId === selectedDivision &&
                match.leagueDay === selectedLeagueDay
            ).length
          }{" "}
          <span>partidos totales</span>
        </div>
        <div
          className={`stats-item ${
            selectedStat === 0 ? "stats-item-selected" : ""
          }`}
          onClick={() => setSelectedStat(0)}
        >
          {filteredMatchesNoDate} <span>pend. fecha</span>
        </div>
        <div
          className={`stats-item ${
            selectedStat === 1 ? "stats-item-selected" : ""
          }`}
          onClick={() => setSelectedStat(1)}
        >
          {filteredMatchesPendGame} <span>pend. jugar</span>
        </div>
        <div
          className={`stats-item ${
            selectedStat === 2 ? "stats-item-selected" : ""
          }`}
          onClick={() => setSelectedStat(2)}
        >
          {filteredMatchesPendRev} <span>pend. revisión</span>
        </div>
        <div
          className={`stats-item ${
            selectedStat === 3 ? "stats-item-selected" : ""
          }`}
          onClick={() => setSelectedStat(3)}
        >
          {filteredMatchesRev} <span>revisados</span>
        </div>
      </Stats>
      <MatchesList>
        {filteredMatches && filteredMatches.length > 0 ? (
          filteredMatches.map((match) => (
            <MatchSummary
              key={match.matchId}
              matchId={match.matchId}
              status={match.status}
              matchDate={match.matchDate}
              playerAusername={match.playerAusername}
              playerAresult={match.playerAresult}
              playerAaw={match.playerAaw}
              playerBusername={match.playerBusername}
              playerBresult={match.playerBresult}
              playerBaw={match.playerBaw}
            />
          ))
        ) : (
          <p>No hay partidos para este día.</p>
        )}
      </MatchesList>
    </Wrapper>
  );
};

const Wrapper = styled.section`
  min-height: 80vh;
  .title {
    margin-bottom: 4rem;
  }
  .error {
    width: 100%;
    height: 60vh;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .other-options {
    margin-bottom: 4rem;
  }
`;
const Divisions = styled.div`
  margin-bottom: 2rem;
  display: flex;
  flex-direction: row;
  justify-content: center;
  > * {
    margin: 0.5rem;
  }
`;
const Division = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  border-radius: 8px;
  cursor: pointer;

  img {
    width: 4rem;
    height: 4rem;
    -webkit-filter: grayscale(100%);
    filter: grayscale(100%);
    border: 1px solid var(--clr-black);
    border-radius: 20%;
  }

  .selected-division {
    -webkit-filter: grayscale(0);
    filter: grayscale(0);
    border: 1px solid var(--clr-violet);
  }

  img:hover {
    -webkit-filter: grayscale(0);
    filter: grayscale(0);
  }
`;
const LeagueDays = styled.div`
  display: flex;
  width: 100%;
  flex-direction: row;
  justify-content: space-evenly;
  align-items: center;
  padding-left: 2rem;
  padding-right: 2rem;
  background-color: var(--clr-grey-d);
  border-radius: 10px;

  .league-day-item {
    width: 40%;
    display: flex;
    justify-content: center;
    align-items: center;
    padding-bottom: 0.3rem;
    padding-top: 0.3rem;
    margin-bottom: 0.3rem;
    margin-top: 0.3rem;
    cursor: pointer;
    border: 1px solid var(--clr-grey-d);
  }
  .league-day-item:hover {
    background-color: var(--clr-black);
    border-radius: 20px;
    border: 1px solid var(--clr-violet);
  }
  .league-day-item-selected {
    background-color: var(--clr-black);
    border-radius: 20px;
    border: 1px solid var(--clr-violet);
  }
`;
const Stats = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 2rem;
  margin-bottom: 2rem;
  .stats-item {
    margin-left: 1rem;
    margin-right: 1rem;
    font-size: 48px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    background-color: var(--clr-grey-c);
    border: 2px solid var(--clr-grey-d);
    border-radius: 10px;
    padding: 1rem;
    cursor: pointer;

    span {
      font-size: 16px;
    }
  }

  .stats-item:hover {
    border: 2px solid var(--clr-violet);
  }

  .stats-item-selected {
    border: 2px solid var(--clr-violet);
  }
`;
const MatchesList = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  margin-bottom: 4rem;
`;

export default AdminTournamentMatches;
