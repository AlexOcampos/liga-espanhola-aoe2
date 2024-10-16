import React, { useEffect, useState } from "react";
import styled from "styled-components";
import dayjs from "dayjs";
import "dayjs/locale/es";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { StaticDateTimePicker } from "@mui/x-date-pickers/StaticDateTimePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useNavContext } from "../../context/nav_context";
import {
  api_v3_get_streaming_by_match,
  api_v3_create_streaming_by_match,
  api_v3_update_streaming_by_match,
  api_v3_delete_streaming_by_match,
  api_v3_list_of_players_by_playerIds,
} from "../../utils/constants";

dayjs.locale("es");

const StreamerMenu = ({ matchId, tournamentId, isAdmin }) => {
  const { user, accessToken } = useNavContext();
  const [selectedOption, setSelectedOption] = useState(null);
  const [dateTime, setDateTime] = useState(null);
  const [showDateTimePicker, setShowDateTimePicker] = useState(false);
  const [url, setUrl] = useState("");
  const [isUrlSaved, setIsUrlSaved] = useState(false);
  const [matchStreamingId, setMatchStreamingId] = useState(null);
  const [streamerName, setStreamerName] = useState("");
  const [isStreamer, setIsStreamer] = useState(false);

  useEffect(() => {
    if (user) {
      // Check if the current user is a streamer
      setIsStreamer(
        user.tournamentHistory.some(
          (t) => t.tournamentId === tournamentId && t.isStreamer === true
        )
      );
    }
    // Fetch streaming data when the component mounts
    fetch(api_v3_get_streaming_by_match(matchId), {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          // If response is not OK, consider there's no data
          throw new Error("Network response was not ok");
        }
        return response.json();
      })
      .then((data) => {
        // If data exists, set the state accordingly
        if (data && data.streamingType) {
          setMatchStreamingId(data.matchStreamingId);
          let option = null;
          if (data.streamingType === "LIVE") {
            option = "directo";
          } else if (data.streamingType === "LIVE-VOD") {
            option = "diferido";
          } else if (data.streamingType === "VOD") {
            option = "transmitido";
          }
          setSelectedOption(option);

          if (option === "directo" || option === "diferido") {
            // Parse the streamingDate into a dayjs object
            const date = dayjs(data.streamingDate);
            setDateTime(date);
            setShowDateTimePicker(false);
          } else if (option === "transmitido") {
            setUrl(data.streamingLink);
            setIsUrlSaved(true);
          }

          // Get the streamerId and fetch streamer information
          const streamerId = data.streamerId;
          if (streamerId) {
            if (user && streamerId === user.playerId) {
              // If the streamer is the current user
              setStreamerName(user.username);
            } else {
              // Fetch the streamer info
              fetch(api_v3_list_of_players_by_playerIds(streamerId), {
                headers: {
                  Authorization: `Bearer ${accessToken}`,
                },
              })
                .then((response) => {
                  if (!response.ok) {
                    throw new Error("Error fetching streamer info");
                  }
                  return response.json();
                })
                .then((playerData) => {
                  // Assuming the response is an array of players
                  if (playerData && playerData.length > 0) {
                    setStreamerName(playerData[0].username);
                  } else {
                    console.error("Streamer info not found");
                  }
                })
                .catch((error) => {
                  console.error("Error fetching streamer info:", error);
                });
            }
          }
        } else {
          // No data, show the initial menu
          setSelectedOption(null);
        }
      })
      .catch((error) => {
        console.error("Error fetching streaming data:", error);
        // On error, show the initial menu
        setSelectedOption(null);
      });
  }, [matchId, accessToken, user]);

  const capitalizeFirstLetter = (string) =>
    string.charAt(0).toUpperCase() + string.slice(1);

  const onChangeDateTimePicker = (newDate) => {
    setDateTime(newDate);
    setShowDateTimePicker(false);

    // Prepare data to send
    const streamingType = selectedOption === "directo" ? "LIVE" : "LIVE-VOD";
    const streamingDate = newDate.toISOString(); // Ensure the date is in ISO format

    const body = {
      matchId,
      tournamentId,
      streamerId: user.playerId, // Use playerId here
      streamingType,
      streamingDate,
    };

    if (matchStreamingId) {
      // Update existing streaming
      fetch(api_v3_update_streaming_by_match(matchStreamingId), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(body),
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error("Error updating streaming");
          }
          return response.json();
        })
        .then((data) => {
          console.log("Streaming updated successfully");
        })
        .catch((error) => {
          console.error("Error updating streaming:", error);
        });
    } else {
      // Create new streaming
      fetch(api_v3_create_streaming_by_match(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(body),
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error("Error creating streaming");
          }
          return response.json();
        })
        .then((data) => {
          setMatchStreamingId(data.matchStreamingId);
          console.log("Streaming created successfully");
        })
        .catch((error) => {
          console.error("Error creating streaming:", error);
        });
    }
  };

  const formatDateMessage = (dateTime, selectedOption, streamerName) => {
    const today = dayjs().startOf("day");
    const tomorrow = dayjs().add(1, "day").startOf("day");
    const dateOnly = dateTime.startOf("day");

    let dayText = "";

    if (dateOnly.isSame(today)) {
      dayText = "Hoy";
    } else if (dateOnly.isSame(tomorrow)) {
      dayText = "Mañana";
    } else if (dateOnly.isBefore(today.add(7, "day"))) {
      const dayOfWeek = dateTime.locale("es").format("dddd");
      dayText = `El ${capitalizeFirstLetter(dayOfWeek)}`;
    } else {
      const dayOfWeek = dateTime.locale("es").format("dddd");
      const dateStr = dateTime.locale("es").format("DD/MMM");
      dayText = `El ${capitalizeFirstLetter(dayOfWeek)} ${dateStr}`;
    }

    const timeStr = dateTime.format("HH:mm");
    const modeText =
      selectedOption === "directo" ? "en directo" : "en diferido";

    return `${dayText} a las ${timeStr} ${modeText} en el canal de ${streamerName}`;
  };

  const handleFutureSelectedOption = (option) => {
    setSelectedOption(option);
    setShowDateTimePicker(true);
    setStreamerName(user.username); // Set the streamerName to current user's username
  };

  const deleteStreaming = () => {
    if (matchStreamingId) {
      fetch(api_v3_delete_streaming_by_match(matchStreamingId), {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error("Error deleting streaming");
          }
          // Reset the state
          setMatchStreamingId(null);
          setSelectedOption(null);
          setDateTime(null);
          setShowDateTimePicker(false);
          setUrl("");
          setIsUrlSaved(false);
          setStreamerName("");
          console.log("Streaming deleted successfully");
        })
        .catch((error) => {
          console.error("Error deleting streaming:", error);
        });
    } else {
      // No matchStreamingId, just reset the state
      setSelectedOption(null);
      setDateTime(null);
      setShowDateTimePicker(false);
      setUrl("");
      setIsUrlSaved(false);
      setStreamerName("");
    }
  };

  const handleSaveUrl = () => {
    // Prepare data to send
    const body = {
      matchId,
      tournamentId,
      streamerId: user.playerId, // Use playerId here
      streamingType: "VOD",
      streamingLink: url,
    };

    if (matchStreamingId) {
      // Update existing streaming
      fetch(api_v3_update_streaming_by_match(matchStreamingId), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(body),
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error("Error updating streaming");
          }
          return response.json();
        })
        .then((data) => {
          setIsUrlSaved(true);
          console.log("Streaming updated successfully");
        })
        .catch((error) => {
          console.error("Error updating streaming:", error);
        });
    } else {
      // Create new streaming
      fetch(api_v3_create_streaming_by_match(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(body),
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error("Error creating streaming");
          }
          return response.json();
        })
        .then((data) => {
          setMatchStreamingId(data.matchStreamingId);
          setIsUrlSaved(true);
          console.log("Streaming created successfully");
        })
        .catch((error) => {
          console.error("Error creating streaming:", error);
        });
    }
  };

  console.log(
    `StreamerMenu: isStreamer: ${isStreamer} - matchStreamingId: ${matchStreamingId}`
  );
  if (!isStreamer && !matchStreamingId) {
    return null;
  }

  return (
    <Wrapper>
      {isStreamer ? <h2>Opciones de Streamer</h2> : ""}
      {!isStreamer && matchStreamingId ? <h2>Streaming</h2> : ""}
      {isStreamer && selectedOption === null && (
        <>
          ¿Vas a retransmitir la partida?
          <div className="button-container">
            <button
              className="btn"
              onClick={() => handleFutureSelectedOption("directo")}
            >
              La voy a dar en directo
            </button>
            <button
              className="btn"
              onClick={() => handleFutureSelectedOption("diferido")}
            >
              La voy a dar en diferido
            </button>
            <button
              className="btn"
              onClick={() => {
                setSelectedOption("transmitido");
                setStreamerName(user.username); // Set the streamerName
              }}
            >
              Ya la he transmitido
            </button>
          </div>
        </>
      )}

      {showDateTimePicker && (
        <div>
          <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
            <StaticDateTimePicker
              ampm={false}
              orientation="portrait"
              openTo="day"
              views={["day", "hours", "minutes"]}
              onAccept={(newValue) => onChangeDateTimePicker(newValue)}
              onClose={() => setShowDateTimePicker(false)}
              localeText={{
                toolbarTitle: "Selecciona fecha y hora",
              }}
            />
          </LocalizationProvider>
        </div>
      )}

      {!showDateTimePicker &&
        (selectedOption === "directo" || selectedOption === "diferido") &&
        dateTime &&
        streamerName && (
          <div>
            <p>{formatDateMessage(dateTime, selectedOption, streamerName)}</p>
            {isStreamer ? (
              <button
                className="btn"
                onClick={() => handleFutureSelectedOption(selectedOption)}
              >
                Editar hora
              </button>
            ) : (
              ""
            )}
            {isStreamer ? (
              <button className="btn" onClick={() => deleteStreaming()}>
                Borrar
              </button>
            ) : (
              ""
            )}
          </div>
        )}

      {selectedOption === "transmitido" &&
        (!isUrlSaved ? (
          <div>
            <input
              type="text"
              className="input-text-field-big"
              placeholder="Ingresa la URL del VOD"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <button className="btn" onClick={handleSaveUrl}>
              Guardar
            </button>
          </div>
        ) : (
          <div>
            <p>Partida ya casteada en el canal de {streamerName}</p>
            <button className="btn" onClick={() => window.open(url, "_blank")}>
              Ver VOD
            </button>
            {isStreamer ? (
              <button className="btn" onClick={() => deleteStreaming()}>
                Borrar
              </button>
            ) : (
              ""
            )}
          </div>
        ))}
    </Wrapper>
  );
};

const Wrapper = styled.section`
  background-color: var(--clr-yellow-light);
  padding: 1rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  color: var(--clr-black);
  display: flex;
  flex-direction: column;

  p {
    color: var(--clr-black);
  }

  .btn {
    width: 20rem;
    margin: 0.5rem;
  }

  .button-container {
    display: flex;
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
  }

  .input-text-field-big {
    width: 100%;
    padding: 0.5rem;
    margin: 0.5rem 0;
  }
`;

export default StreamerMenu;
