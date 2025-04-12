import React from "react";
import { formatDateMessage } from "../utils/dateFormatting";

const ScheduledStreaming = ({
  dateTime,
  selectedOption,
  streamerName,
  onEditClick,
  onDeleteClick,
  isStreamer,
}) => (
  <div>
    <p>{formatDateMessage(dateTime, selectedOption, streamerName)}</p>
    {isStreamer && (
      <>
        <button className="btn" onClick={onEditClick}>
          Editar hora
        </button>
        <button className="btn" onClick={onDeleteClick}>
          Borrar
        </button>
      </>
    )}
  </div>
);

export default ScheduledStreaming;
