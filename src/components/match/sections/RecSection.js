import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { FiDownload, FiUpload } from "react-icons/fi";
import { api_v3_download_match_rec } from "../../../utils/constants";
import {
  mapReplayUploadError,
  REPLAY_EXTENSION,
  REPLAY_MAX_UPLOAD_MB,
  validateReplayFile,
} from "../../../utils/matchReplay";

const RecSection = ({
  matchId,
  isPublic,
  games = [],
  division,
  onUploadRec,
  getDownloadUrl = api_v3_download_match_rec,
}) => {
  const mountedRef = useRef(true);
  const inputRefs = useRef({});
  const [uploadingSeq, setUploadingSeq] = useState(null);
  const [feedbackBySeq, setFeedbackBySeq] = useState({});

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const gamesWithRec = games.filter((g) => Boolean(g.gameId && g.gameRec));
  if (isPublic && gamesWithRec.length === 0) return null;

  const visibleGames = isPublic ? gamesWithRec : games;

  const handleFileChange = async (game, event) => {
    const file = event.target.files?.[0];
    // Reset input so selecting the same file again still triggers onChange.
    event.target.value = "";
    if (!file || !onUploadRec) return;

    const seq = game.sequence;
    const validation = validateReplayFile(file);
    if (!validation.valid) {
      setFeedbackBySeq((prev) => ({
        ...prev,
        [seq]: { type: "error", message: validation.error },
      }));
      return;
    }

    setUploadingSeq(seq);
    setFeedbackBySeq((prev) => {
      const next = { ...prev };
      delete next[seq];
      return next;
    });

    try {
      await onUploadRec(game, file);
      if (mountedRef.current) {
        setFeedbackBySeq((prev) => ({
          ...prev,
          [seq]: { type: "success", message: "Rec subida correctamente." },
        }));
      }
    } catch (error) {
      if (mountedRef.current) {
        setFeedbackBySeq((prev) => ({
          ...prev,
          [seq]: { type: "error", message: mapReplayUploadError(error) },
        }));
      }
    } finally {
      if (mountedRef.current) {
        setUploadingSeq(null);
      }
    }
  };

  return (
    <SectionCard>
      <SectionHeader>RECS</SectionHeader>
      {!isPublic ? (
        <RecHint>
          Sube archivos <Highlight>{REPLAY_EXTENSION}</Highlight> (máx.{" "}
          {REPLAY_MAX_UPLOAD_MB} MB). Cualquier usuario podrá descargarlos.
          {division ? (
            <>
              {" "}
              Canal:{" "}
              <RecChannel>
                #{division.name.replace(" ", "-").toLowerCase()}-recs
              </RecChannel>
            </>
          ) : null}
        </RecHint>
      ) : null}

      <RecList>
        {visibleGames.map((game, index) => {
          const seq = game.sequence || index + 1;
          const hasRec = Boolean(game.gameId && game.gameRec);
          const isUploading = uploadingSeq === seq;
          const feedback = feedbackBySeq[seq];
          const mapLabel =
            game.map && game.map !== "cm_generic" ? game.map : null;

          return (
            <RecItem key={game.gameId || `seq-${seq}`}>
              <RecRow>
                <RecInfo>
                  <RecTitle>Partida {seq}</RecTitle>
                  {mapLabel ? <MapBadge>{mapLabel}</MapBadge> : null}
                  {hasRec ? <StatusBadge>Rec subida</StatusBadge> : null}
                </RecInfo>

                <RecActions>
                  {hasRec ? (
                    <DownloadButton
                      href={getDownloadUrl(matchId, game.gameId)}
                      download={game.gameRec}
                    >
                      <FiDownload aria-hidden="true" />
                      <span>Descargar</span>
                    </DownloadButton>
                  ) : null}

                  {!isPublic ? (
                    <>
                      <HiddenInput
                        ref={(el) => {
                          inputRefs.current[seq] = el;
                        }}
                        type="file"
                        accept={REPLAY_EXTENSION}
                        aria-label={`Subir rec Partida ${seq}`}
                        onChange={(e) => handleFileChange(game, e)}
                      />
                      <UploadButton
                        type="button"
                        disabled={isUploading}
                        onClick={() => inputRefs.current[seq]?.click()}
                      >
                        <FiUpload aria-hidden="true" />
                        <span>
                          {isUploading
                            ? "Subiendo..."
                            : hasRec
                            ? "Reemplazar"
                            : "Subir rec"}
                        </span>
                      </UploadButton>
                    </>
                  ) : null}
                </RecActions>
              </RecRow>

              {feedback ? (
                <FeedbackText $type={feedback.type}>
                  {feedback.message}
                </FeedbackText>
              ) : null}
            </RecItem>
          );
        })}
      </RecList>
    </SectionCard>
  );
};

const SectionCard = styled.div`
  background: var(--v-surface);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 20px;
  padding: 1.25rem;
`;

const SectionHeader = styled.h4`
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--v-mint);
  margin: 0 0 0.75rem;
`;

const RecHint = styled.p`
  font-family: var(--v-font-body);
  font-size: 12px;
  color: var(--v-fg-muted);
  margin: 0 0 0.9rem;
  line-height: 1.45;
`;

const Highlight = styled.span`
  font-family: var(--v-font-mono);
  color: var(--v-fg);
`;

const RecChannel = styled.span`
  color: var(--v-gold);
  font-weight: 600;
`;

const RecList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;

const RecItem = styled.div`
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  padding: 0.65rem 0.85rem;
`;

const RecRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

const RecInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

const RecTitle = styled.span`
  font-family: var(--v-font-body);
  font-size: 13px;
  font-weight: 600;
  color: var(--v-fg);
`;

const MapBadge = styled.span`
  font-family: var(--v-font-mono);
  font-size: 10px;
  color: var(--v-fg-muted);
  text-transform: uppercase;
  padding: 0.15rem 0.45rem;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.06);
`;

const StatusBadge = styled.span`
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  color: var(--v-mint);
  padding: 0.15rem 0.45rem;
  border-radius: 6px;
  background: rgba(60, 255, 208, 0.12);
`;

const RecActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const HiddenInput = styled.input`
  display: none;
`;

const actionBaseStyles = `
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-family: var(--v-font-mono);
  font-size: 11px;
  font-weight: 600;
  padding: 0.4rem 0.75rem;
  border-radius: 20px;
  text-decoration: none;
  cursor: pointer;
  transition: opacity var(--v-transition), background var(--v-transition);
`;

const DownloadButton = styled.a`
  ${actionBaseStyles}
  color: #000;
  background: var(--v-mint);
  border: none;

  &:hover {
    opacity: 0.85;
  }
`;

const UploadButton = styled.button`
  ${actionBaseStyles}
  color: var(--v-fg);
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);

  &:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.14);
  }

  &:disabled {
    opacity: 0.55;
    cursor: wait;
  }
`;

const FeedbackText = styled.p`
  font-family: var(--v-font-body);
  font-size: 12px;
  margin: 0.45rem 0 0;
  color: ${({ $type }) => ($type === "error" ? "#ff6b6b" : "var(--v-mint)")};
`;

export default RecSection;
