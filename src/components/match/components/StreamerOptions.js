import React from "react";

const StreamerOptions = ({ onOptionSelect }) => (
  <>
    ¿Vas a retransmitir la partida?
    <div className="button-container">
      <button className="btn" onClick={() => onOptionSelect("directo")}>
        La voy a dar en directo
      </button>
      <button className="btn" onClick={() => onOptionSelect("diferido")}>
        La voy a dar en diferido
      </button>
      <button className="btn" onClick={() => onOptionSelect("transmitido")}>
        Ya la he transmitido
      </button>
    </div>
  </>
);

export default StreamerOptions;
