import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { TfiClose } from "react-icons/tfi";
import axios from "axios";
import ReactECharts from "echarts-for-react";
import { Space, Button } from "antd";
import { api_v3_user_aoe2_info } from "../../../utils/constants";

const Aoe2InfoPopup = ({ setOpenPopup, user, resources = [] }) => {
  const [playerInfo, setPlayerInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Llamada a la API para obtener la información del jugador
  useEffect(() => {
    const fetchPlayerInfo = async () => {
      try {
        const response = await axios.get(api_v3_user_aoe2_info(user.playerId));
        setPlayerInfo(response.data);
        setLoading(false);
      } catch (err) {
        setError("Error al cargar la información del jugador");
        setLoading(false);
      }
    };

    fetchPlayerInfo();
  }, [user.playerId]);

  if (loading) {
    return <div>Cargando...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  // Manejo cuando aoe2Info es null
  if (!playerInfo.aoe2Info) {
    return (
      <Wrapper>
        <div className="selector-container">
          <div className="close-icon" onClick={() => setOpenPopup(false)}>
            <TfiClose />
          </div>
          <h3>Aoe2 Info</h3>
          <p className="error">
            No hay información del perfil de AoE2 disponible (ha jugado al menos
            10 partidas recientemente?)
          </p>
          <Space
            size="middle"
            wrap
            style={{
              marginBottom: "16px",
              justifyContent: "center",
              width: "100%",
            }}
          >
            {resources?.map((resource) => (
              <Button
                key={resource.url}
                type="text"
                href={`${resource.url}${user.aoe2ProfileId}`}
                target="_blank"
                icon={
                  <img
                    src={`https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/${resource.icon}`}
                    alt={resource.alt}
                    title={resource.alt}
                    style={{ width: "24px", height: "24px" }}
                  />
                }
              />
            ))}
          </Space>
        </div>
      </Wrapper>
    );
  }

  // Datos del jugador desde la respuesta
  const {
    avgElo,
    hasPlayed50Games,
    hasPlayed10GamesInLast45Days,
    accountOlderThan3Months,
    numberOfGamesInLast45Days,
    olderFirstGameDate,
    numberOfGames,
  } = playerInfo.aoe2Info;

  // Datos para el gráfico
  const ratings = (playerInfo.aoe2Info.ratings || [])
    .map((rating) => ({
      elo: rating.elo,
      date: new Date(rating.date), // Convertimos a objeto Date para poder ordenar
    }))
    .sort((a, b) => a.date - b.date); // Ordenamos de la fecha más antigua a la más reciente

  // Opciones para el gráfico de área a gran escala con dataZoom
  const chartOptions = {
    title: {
      text: "Historial de Elo",
    },
    tooltip: {
      trigger: "axis",
    },
    xAxis: {
      type: "category",
      data: ratings.map((r) => r.date.toLocaleDateString()), // Pasamos las fechas en el orden correcto
      name: "Fecha",
      boundaryGap: false,
    },
    yAxis: {
      type: "value",
      name: "Elo",
    },
    series: [
      {
        name: "Elo",
        data: ratings.map((r) => r.elo),
        type: "line",
        areaStyle: {}, // Estilo de área para crear el gráfico de área
        smooth: true, // Suavizar la línea
        color: "#5470c6",
        large: true, // Habilitar procesamiento a gran escala
      },
    ],
    dataZoom: [
      {
        type: "slider", // Control tipo slider en la parte inferior
        start: 0, // Empieza desde el 0% (todo el rango de tiempo visible)
        end: 100, // Hasta el 100% del rango visible
        xAxisIndex: 0,
      },
      {
        type: "inside", // Permite hacer zoom desplazando con el ratón
        start: 0,
        end: 100,
      },
    ],
  };

  return (
    <Wrapper>
      <div className="selector-container">
        <div className="close-icon" onClick={() => setOpenPopup(false)}>
          <TfiClose />
        </div>
        <h3>Aoe2 Info</h3>
        {avgElo === 0 ? (
          <p className="error">
            Error obteniendo la info. Revisar perfil manualmente
          </p>
        ) : (
          ""
        )}

        <Space
          size="middle"
          wrap
          style={{
            marginBottom: "16px",
            justifyContent: "center",
            width: "100%",
          }}
        >
          {resources?.map((resource) => (
            <Button
              key={resource.url}
              type="text"
              href={`${resource.url}${user.aoe2ProfileId}`}
              target="_blank"
              icon={
                <img
                  src={`https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/${resource.icon}`}
                  alt={resource.alt}
                  title={resource.alt}
                  style={{ width: "24px", height: "24px" }}
                />
              }
            />
          ))}
        </Space>

        <div className="info-container">
          <p>
            <strong>Elo Promedio:</strong> {avgElo}
          </p>
          <p>
            <strong>Ha jugado 50 partidas:</strong>{" "}
            {hasPlayed50Games ? "Sí" : "No"} ({numberOfGames})
          </p>
          <p>
            <strong>Ha jugado 10 partidas en los últimos 45 días:</strong>{" "}
            {hasPlayed10GamesInLast45Days ? "Sí" : "No"} (
            {numberOfGamesInLast45Days} partidas)
          </p>
          <p>
            <strong>Cuenta más antigua de 3 meses:</strong>{" "}
            {accountOlderThan3Months ? "Sí" : "No"} ({olderFirstGameDate})
          </p>
        </div>
        <ReactECharts
          option={chartOptions}
          style={{ height: "400px", width: "100%" }}
        />
      </div>
    </Wrapper>
  );
};

const Wrapper = styled.div`
  position: fixed; /* Sit on top of the page content */
  width: 100%; /* Full width (cover the whole page) */
  height: 100%; /* Full height (cover the whole page) */
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5); /* Black background with opacity */
  z-index: 2; /* Specify a stack order in case you're using a different order for other elements */
  display: flex;
  justify-content: center;
  align-items: center;
  color: black;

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

  .selector-container {
    width: 80%;
    height: 80%;
    background-color: var(--clr-grey-1);
    z-index: 5;
    color: black;
    padding: 2rem;
    overflow: auto;

    p {
      color: black;
    }
  }

  .info-container {
    margin-bottom: 2rem;
  }

  .error {
    color: red !important;
  }
`;

export default Aoe2InfoPopup;
