import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useParams, Link } from "react-router-dom";
import { TfiAngleLeft } from "react-icons/tfi";
import { FiPlus, FiTrash2, FiEdit } from "react-icons/fi";
import axios from "axios";
import { useNavContext } from "../context/nav_context";
import { Loading } from "../components";
import {
  api_v3_get_tournament_details_admin,
  api_v3_update_tournament_details,
} from "../utils/constants";

const AdminTournamentDetails = () => {
  const { tournamentId } = useParams();
  const { user } = useNavContext();
  const [isLoading, setIsLoading] = useState(true);
  const [tournamentDetails, setTournamentDetails] = useState(null);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);

  // Form state
  const [image, setImage] = useState("");
  const [handbookLink, setHandbookLink] = useState("");
  const [maps, setMaps] = useState([]);
  const [drafts, setDrafts] = useState({
    draft_PA3: { mapLink: "", civLink: "" },
    draft_BO5: { mapLink: "", civLink: "" },
  });
  const [descriptions, setDescriptions] = useState([]);

  useEffect(() => {
    const fetchTournamentDetails = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(
          api_v3_get_tournament_details_admin(tournamentId)
        );
        setTournamentDetails(response.data);

        // Initialize form state with fetched data
        setImage(response.data.image || "");
        setHandbookLink(response.data.handbookLink || "");
        setMaps(response.data.maps || []);
        setDrafts(
          response.data.drafts || {
            draft_PA3: { mapLink: "", civLink: "" },
            draft_BO5: { mapLink: "", civLink: "" },
          }
        );
        setDescriptions(response.data.tournamentDescriptions || []);

        setError(null);
      } catch (error) {
        console.error("Error fetching tournament details:", error);
        setError("Error al cargar los detalles del torneo");

        // Initialize with empty data if fetch fails
        setImage("");
        setHandbookLink("");
        setMaps([]);
        setDrafts({
          draft_PA3: { mapLink: "", civLink: "" },
          draft_BO5: { mapLink: "", civLink: "" },
        });
        setDescriptions([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTournamentDetails();
  }, [tournamentId]);

  // Función para formatear una fecha UTC para mostrarla en el input
  const formatDateForInput = (utcDateString) => {
    if (!utcDateString) return "";
    // Crear una fecha a partir del string UTC
    const date = new Date(utcDateString);
    // Formatear la fecha para el input datetime-local
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  // Función para convertir una fecha del input a formato UTC ISO
  const convertToUTC = (inputDateString) => {
    if (!inputDateString) return "";

    // Crear una fecha a partir del string del input (que está en hora local)
    const localDate = new Date(inputDateString);

    // Convertir a UTC ISO string (esto resta automáticamente el offset de la zona horaria)
    return localDate.toISOString();
  };

  // Función para preparar los datos antes de enviarlos al servidor
  const prepareDataForSave = () => {
    // Convertir todas las fechas de revelación de mapas de hora española a UTC
    const updatedMaps = maps.map((map) => {
      if (map.revealDate) {
        // Si la fecha ya está en formato ISO, la dejamos como está
        if (map.revealDate.endsWith("Z")) {
          return map;
        }
        // Si no, la convertimos a UTC
        return {
          ...map,
          revealDate: convertToUTC(map.revealDate),
        };
      }
      return map;
    });

    return {
      image,
      handbookLink,
      maps: updatedMaps,
      drafts,
      tournamentDescriptions: descriptions,
      tournamentId,
    };
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage(null);

    // Preparar los datos
    const updatedDetails = prepareDataForSave();

    try {
      const method = tournamentDetails ? "put" : "post";
      await axios({
        method,
        url: api_v3_update_tournament_details(tournamentId),
        data: updatedDetails,
      });

      setSaveMessage({
        type: "success",
        text: "Detalles guardados correctamente",
      });

      // Refresh data
      const response = await axios.get(
        api_v3_get_tournament_details_admin(tournamentId)
      );
      setTournamentDetails(response.data);
    } catch (error) {
      console.error("Error saving tournament details:", error);
      setSaveMessage({
        type: "error",
        text: "Error al guardar los detalles del torneo",
      });
    } finally {
      setIsSaving(false);

      // Clear message after 3 seconds
      setTimeout(() => {
        setSaveMessage(null);
      }, 3000);
    }
  };

  // Maps handlers
  const addMap = () => {
    const newMap = {
      id: maps.length > 0 ? Math.max(...maps.map((m) => m.id)) + 1 : 1,
      mapName: "",
      mapImage: "",
      revealDate: new Date().toISOString(),
    };
    setMaps([...maps, newMap]);
  };

  const updateMap = (index, field, value) => {
    const updatedMaps = [...maps];
    updatedMaps[index] = { ...updatedMaps[index], [field]: value };
    setMaps(updatedMaps);
  };

  const removeMap = (index) => {
    const updatedMaps = [...maps];
    updatedMaps.splice(index, 1);
    setMaps(updatedMaps);
  };

  const moveMapUp = (index) => {
    if (index === 0) return; // No se puede mover hacia arriba si ya está en la primera posición
    const updatedMaps = [...maps];
    const temp = updatedMaps[index];
    updatedMaps[index] = updatedMaps[index - 1];
    updatedMaps[index - 1] = temp;
    setMaps(updatedMaps);
  };

  const moveMapDown = (index) => {
    if (index === maps.length - 1) return; // No se puede mover hacia abajo si ya está en la última posición
    const updatedMaps = [...maps];
    const temp = updatedMaps[index];
    updatedMaps[index] = updatedMaps[index + 1];
    updatedMaps[index + 1] = temp;
    setMaps(updatedMaps);
  };

  // Descriptions handlers
  const addDescription = () => {
    const newDescription = {
      id:
        descriptions.length > 0
          ? Math.max(...descriptions.map((d) => d.id)) + 1
          : 1,
      title: "",
      text: "",
    };
    setDescriptions([...descriptions, newDescription]);
  };

  const updateDescription = (index, field, value) => {
    const updatedDescriptions = [...descriptions];
    updatedDescriptions[index] = {
      ...updatedDescriptions[index],
      [field]: value,
    };
    setDescriptions(updatedDescriptions);
  };

  const removeDescription = (index) => {
    const updatedDescriptions = [...descriptions];
    updatedDescriptions.splice(index, 1);
    setDescriptions(updatedDescriptions);
  };

  // Drafts handlers
  const updateDraft = (draftType, field, value) => {
    setDrafts({
      ...drafts,
      [draftType]: {
        ...drafts[draftType],
        [field]: value,
      },
    });
  };

  if (!user) {
    return (
      <Wrapper className="page section section-center">
        Debes iniciar sesión para acceder a este perfil.
      </Wrapper>
    );
  }

  if (!user.isAdmin) {
    return (
      <Wrapper className="page section section-center">
        Lo siento majete, pero estás intentando acceder a donde no debes.
      </Wrapper>
    );
  }

  if (isLoading) {
    return <Loading />;
  }

  return (
    <Wrapper>
      <div className="title">
        <h2>Detalles del Torneo</h2>
        <div className="underline"></div>
      </div>

      <div className="other-options">
        <Link to="/admin/" className="btn">
          <TfiAngleLeft />
          Admin Home
        </Link>
      </div>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      {saveMessage && (
        <SaveMessage className={saveMessage.type}>
          {saveMessage.text}
        </SaveMessage>
      )}

      <FormContainer>
        <Section>
          <h3>Información General</h3>
          <FormGroup>
            <label>URL de la imagen del torneo:</label>
            <input
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://ejemplo.com/imagen.png"
            />
          </FormGroup>

          <FormGroup>
            <label>URL del manual del torneo:</label>
            <input
              type="text"
              value={handbookLink}
              onChange={(e) => setHandbookLink(e.target.value)}
              placeholder="https://docs.google.com/document/..."
            />
          </FormGroup>

          {image && (
            <ImagePreview>
              <h4>Vista previa de la imagen:</h4>
              <img src={image} alt="Vista previa del torneo" />
            </ImagePreview>
          )}
        </Section>

        <Section>
          <h3>Configuración de Drafts</h3>

          <SubSection>
            <h4>Draft PA3</h4>
            <FormGroup>
              <label>URL del draft de mapas:</label>
              <input
                type="text"
                value={drafts.draft_PA3?.mapLink || ""}
                onChange={(e) =>
                  updateDraft("draft_PA3", "mapLink", e.target.value)
                }
                placeholder="https://aoe2cm.net/preset/..."
              />
            </FormGroup>
            <FormGroup>
              <label>URL del draft de civilizaciones:</label>
              <input
                type="text"
                value={drafts.draft_PA3?.civLink || ""}
                onChange={(e) =>
                  updateDraft("draft_PA3", "civLink", e.target.value)
                }
                placeholder="https://aoe2cm.net/preset/..."
              />
            </FormGroup>
          </SubSection>

          <SubSection>
            <h4>Draft BO5</h4>
            <FormGroup>
              <label>URL del draft de mapas:</label>
              <input
                type="text"
                value={drafts.draft_BO5?.mapLink || ""}
                onChange={(e) =>
                  updateDraft("draft_BO5", "mapLink", e.target.value)
                }
                placeholder="https://aoe2cm.net/preset/..."
              />
            </FormGroup>
            <FormGroup>
              <label>URL del draft de civilizaciones:</label>
              <input
                type="text"
                value={drafts.draft_BO5?.civLink || ""}
                onChange={(e) =>
                  updateDraft("draft_BO5", "civLink", e.target.value)
                }
                placeholder="https://aoe2cm.net/preset/..."
              />
            </FormGroup>
          </SubSection>
        </Section>

        <Section>
          <div className="section-header">
            <h3>Mapas</h3>
            <button className="add-button" onClick={addMap}>
              <FiPlus /> Añadir Mapa
            </button>
          </div>

          {maps.length === 0 ? (
            <p>No hay mapas configurados. Añade uno con el botón de arriba.</p>
          ) : (
            maps.map((map, index) => (
              <MapItem key={index}>
                <div className="map-header">
                  <h4>Mapa #{index + 1}</h4>
                  <div className="map-actions">
                    {index > 0 && (
                      <button
                        className="move-button move-up"
                        onClick={() => moveMapUp(index)}
                        title="Mover arriba"
                      >
                        ↑
                      </button>
                    )}
                    {index < maps.length - 1 && (
                      <button
                        className="move-button move-down"
                        onClick={() => moveMapDown(index)}
                        title="Mover abajo"
                      >
                        ↓
                      </button>
                    )}
                    <button
                      className="remove-button"
                      onClick={() => removeMap(index)}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>

                <FormGroup>
                  <label>ID:</label>
                  <input
                    type="number"
                    value={map.id}
                    onChange={(e) =>
                      updateMap(index, "id", parseInt(e.target.value))
                    }
                  />
                </FormGroup>

                <FormGroup>
                  <label>Nombre del mapa:</label>
                  <input
                    type="text"
                    value={map.mapName}
                    onChange={(e) =>
                      updateMap(index, "mapName", e.target.value)
                    }
                    placeholder="Nombre del mapa"
                  />
                </FormGroup>

                <FormGroup>
                  <label>URL de la imagen del mapa:</label>
                  <input
                    type="text"
                    value={map.mapImage}
                    onChange={(e) =>
                      updateMap(index, "mapImage", e.target.value)
                    }
                    placeholder="https://ejemplo.com/mapa.png"
                  />
                </FormGroup>

                <FormGroup>
                  <label>Fecha de publicación:</label>
                  <input
                    type="datetime-local"
                    value={
                      map.revealDate ? formatDateForInput(map.revealDate) : ""
                    }
                    onChange={(e) =>
                      updateMap(index, "revealDate", e.target.value)
                    }
                  />
                  <small>
                    <i>(hora española)</i>
                  </small>
                </FormGroup>

                {map.mapImage && (
                  <div className="map-preview">
                    <img src={map.mapImage} alt={map.mapName} />
                  </div>
                )}
              </MapItem>
            ))
          )}
        </Section>

        <Section>
          <div className="section-header">
            <h3>Descripciones</h3>
            <button className="add-button" onClick={addDescription}>
              <FiPlus /> Añadir Descripción
            </button>
          </div>

          {descriptions.length === 0 ? (
            <p>
              No hay descripciones configuradas. Añade una con el botón de
              arriba.
            </p>
          ) : (
            descriptions.map((description, index) => (
              <DescriptionItem key={index}>
                <div className="description-header">
                  <h4>Descripción #{index + 1}</h4>
                  <button
                    className="remove-button"
                    onClick={() => removeDescription(index)}
                  >
                    <FiTrash2 />
                  </button>
                </div>

                <FormGroup>
                  <label>ID:</label>
                  <input
                    type="number"
                    value={description.id}
                    onChange={(e) =>
                      updateDescription(index, "id", parseInt(e.target.value))
                    }
                  />
                </FormGroup>

                <FormGroup>
                  <label>Título:</label>
                  <input
                    type="text"
                    value={description.title}
                    onChange={(e) =>
                      updateDescription(index, "title", e.target.value)
                    }
                    placeholder="Título de la descripción"
                  />
                </FormGroup>

                <FormGroup>
                  <label>Texto (HTML permitido):</label>
                  <textarea
                    value={description.text}
                    onChange={(e) =>
                      updateDescription(index, "text", e.target.value)
                    }
                    placeholder="<div><p>Contenido HTML...</p></div>"
                    rows={10}
                  />
                </FormGroup>

                <div className="description-preview">
                  <h5>Vista previa:</h5>
                  <div dangerouslySetInnerHTML={{ __html: description.text }} />
                </div>
              </DescriptionItem>
            ))
          )}
        </Section>

        <SaveButtonContainer>
          <button
            className="save-button"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? "Guardando..." : "Guardar Cambios"}
          </button>
        </SaveButtonContainer>
      </FormContainer>
    </Wrapper>
  );
};

const Wrapper = styled.section`
  margin: 2rem;

  .title {
    text-align: left;
    margin-bottom: 2rem;
  }

  .underline {
    width: 50px;
    height: 4px;
    background: var(--clr-primary);
    margin-left: 0;
    margin-bottom: 1rem;
  }

  .other-options {
    margin-bottom: 2rem;
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
  }

  .add-button {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background-color: var(--clr-primary);
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;

    &:hover {
      background-color: var(--clr-primary-dark);
    }
  }
`;

const ErrorMessage = styled.div`
  background-color: #f8d7da;
  color: #721c24;
  padding: 1rem;
  margin-bottom: 1rem;
  border-radius: 4px;
  border: 1px solid #f5c6cb;
`;

const SaveMessage = styled.div`
  padding: 1rem;
  margin-bottom: 1rem;
  border-radius: 4px;

  &.success {
    background-color: #d4edda;
    color: #155724;
    border: 1px solid #c3e6cb;
  }

  &.error {
    background-color: #f8d7da;
    color: #721c24;
    border: 1px solid #f5c6cb;
  }
`;

const FormContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const Section = styled.div`
  background-color: var(--clr-grey-d);
  padding: 1.5rem;
  border-radius: 8px;

  h3 {
    margin-top: 0;
    margin-bottom: 1.5rem;
    color: var(--clr-white);
  }
`;

const SubSection = styled.div`
  background-color: var(--clr-black);
  padding: 1rem;
  border-radius: 6px;
  margin-bottom: 1rem;

  h4 {
    margin-top: 0;
    margin-bottom: 1rem;
  }
`;

const FormGroup = styled.div`
  margin-bottom: 1rem;

  label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: bold;
  }

  input,
  textarea {
    width: 100%;
    padding: 0.5rem;
    border: 1px solid var(--clr-grey-1);
    border-radius: 4px;
    background: var(--clr-white);
    color: var(--clr-black);
  }

  input::placeholder,
  textarea::placeholder {
    font-style: italic;
    color: #666;
  }

  textarea {
    resize: vertical;
    min-height: 100px;
  }
`;

const ImagePreview = styled.div`
  margin-top: 1rem;

  h4 {
    margin-bottom: 0.5rem;
  }

  img {
    max-width: 100%;
    max-height: 200px;
    border-radius: 4px;
  }
`;

const MapItem = styled.div`
  background-color: var(--clr-black);
  padding: 1rem;
  border-radius: 6px;
  margin-bottom: 1rem;

  .map-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;

    h4 {
      margin: 0;
    }

    .map-actions {
      display: flex;
      gap: 0.5rem;
    }

    .move-button {
      background-color: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      padding: 0.3rem 0.5rem;
      cursor: pointer;
      font-weight: bold;

      &:hover {
        background-color: #0056b3;
      }

      &.move-up {
        background-color: #28a745;
        &:hover {
          background-color: #218838;
        }
      }

      &.move-down {
        background-color: #17a2b8;
        &:hover {
          background-color: #138496;
        }
      }
    }
  }

  .map-preview {
    margin-top: 1rem;

    img {
      max-width: 100%;
      max-height: 150px;
      border-radius: 4px;
    }
  }

  .remove-button {
    background-color: #dc3545;
    color: white;
    border: none;
    border-radius: 4px;
    padding: 0.3rem 0.5rem;
    cursor: pointer;

    &:hover {
      background-color: #bd2130;
    }
  }
`;

const DescriptionItem = styled.div`
  background-color: var(--clr-black);
  padding: 1rem;
  border-radius: 6px;
  margin-bottom: 1rem;

  .description-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;

    h4 {
      margin: 0;
    }
  }

  .description-preview {
    margin-top: 1rem;
    padding: 1rem;
    background-color: var(--clr-grey-c);
    border-radius: 4px;

    h5 {
      margin-top: 0;
      margin-bottom: 0.5rem;
    }
  }

  .remove-button {
    background-color: #dc3545;
    color: white;
    border: none;
    border-radius: 4px;
    padding: 0.3rem 0.5rem;
    cursor: pointer;

    &:hover {
      background-color: #bd2130;
    }
  }
`;

const SaveButtonContainer = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: 2rem;

  .save-button {
    padding: 0.75rem 1.5rem;
    background-color: var(--clr-primary);
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 1rem;
    cursor: pointer;

    &:hover {
      background-color: var(--clr-primary-dark);
    }

    &:disabled {
      background-color: var(--clr-grey-1);
      cursor: not-allowed;
    }
  }
`;

export default AdminTournamentDetails;
