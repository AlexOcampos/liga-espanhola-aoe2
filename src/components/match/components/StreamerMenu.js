import React from "react";
import styled from "styled-components";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { StaticDateTimePicker } from "@mui/x-date-pickers/StaticDateTimePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useNavContext } from "../../../context/nav_context";
import useStreamingData from "../hooks/useStreamingData";
import StreamerOptions from "./StreamerOptions";
import StreamingDetails from "./StreamingDetails";
import ScheduledStreaming from "./ScheduledStreaming";
import "dayjs/locale/es";

const StreamerMenu = ({ matchId, tournamentId, isAdmin }) => {
  const { user, accessToken } = useNavContext();
  const {
    selectedOption,
    dateTime,
    showDateTimePicker,
    setShowDateTimePicker,
    url,
    setUrl,
    isUrlSaved,
    streamerName,
    isStreamer,
    handleSaveUrl,
    handleDateTimeChange,
    deleteStreaming,
    handleFutureSelectedOption,
  } = useStreamingData({ matchId, tournamentId, user, accessToken });

  console.log(
    `StreamerMenu: isStreamer: ${isStreamer} - selectedOption: ${selectedOption}`
  );
  if (!isStreamer && !selectedOption) {
    return null;
  }

  return (
    <Wrapper>
      {isStreamer ? <h2>Opciones de Streamer</h2> : ""}
      {!isStreamer && selectedOption ? <h2>Streaming</h2> : ""}

      {isStreamer && selectedOption === null && (
        <StreamerOptions
          onOptionSelect={(option) => {
            if (option === "transmitido") {
              handleFutureSelectedOption(option);
            } else {
              setShowDateTimePicker(true);
              handleFutureSelectedOption(option);
            }
          }}
        />
      )}

      {showDateTimePicker && (
        <div>
          <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
            <StaticDateTimePicker
              ampm={false}
              orientation="portrait"
              openTo="day"
              views={["day", "hours", "minutes"]}
              onAccept={handleDateTimeChange}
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
        dateTime && (
          <ScheduledStreaming
            dateTime={dateTime}
            selectedOption={selectedOption}
            streamerName={streamerName}
            onEditClick={() => handleFutureSelectedOption(selectedOption)}
            onDeleteClick={deleteStreaming}
            isStreamer={isStreamer}
          />
        )}

      {selectedOption === "transmitido" && (
        <StreamingDetails
          isUrlSaved={isUrlSaved}
          url={url}
          setUrl={setUrl}
          handleSaveUrl={handleSaveUrl}
          streamerName={streamerName}
          onDeleteClick={deleteStreaming}
          isStreamer={isStreamer}
        />
      )}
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
