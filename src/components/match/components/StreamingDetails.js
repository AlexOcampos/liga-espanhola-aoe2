import React from "react";

const StreamingDetails = ({
  isUrlSaved,
  url,
  setUrl,
  handleSaveUrl,
  streamerName,
  onDeleteClick,
  isStreamer,
}) => {
  if (!isUrlSaved) {
    return (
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
    );
  }

  return (
    <div>
      <p>Partida ya casteada en el canal de {streamerName}</p>
      <button className="btn" onClick={() => window.open(url, "_blank")}>
        Ver VOD
      </button>
      {isStreamer && (
        <button className="btn" onClick={onDeleteClick}>
          Borrar
        </button>
      )}
    </div>
  );
};

export default StreamingDetails;
