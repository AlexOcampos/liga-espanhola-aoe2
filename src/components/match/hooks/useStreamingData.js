import { useState, useEffect } from "react";
import dayjs from "dayjs";
import {
  api_v3_get_streaming_by_match,
  api_v3_create_streaming_by_match,
  api_v3_update_streaming_by_match,
  api_v3_delete_streaming_by_match,
  api_v3_list_of_players_by_playerIds,
} from "../../../utils/constants";

const useStreamingData = ({ matchId, tournamentId, user, accessToken }) => {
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
      setIsStreamer(
        user.tournamentHistory.some(
          (t) => t.tournamentId === tournamentId && t.isStreamer === true
        )
      );
    }

    const fetchStreamingData = async () => {
      try {
        const response = await fetch(api_v3_get_streaming_by_match(matchId), {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (!response.ok) {
          throw new Error("Network response was not ok");
        }

        const data = await response.json();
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
            const date = dayjs(data.streamingDate);
            setDateTime(date);
            setShowDateTimePicker(false);
          } else if (option === "transmitido") {
            setUrl(data.streamingLink);
            setIsUrlSaved(true);
          }

          const streamerId = data.streamerId;
          if (streamerId) {
            if (user && streamerId === user.playerId) {
              setStreamerName(user.username);
            } else {
              const playerResponse = await fetch(
                api_v3_list_of_players_by_playerIds(streamerId),
                {
                  headers: {
                    Authorization: `Bearer ${accessToken}`,
                  },
                }
              );
              if (!playerResponse.ok) {
                throw new Error("Error fetching streamer info");
              }
              const playerData = await playerResponse.json();
              if (playerData && playerData.length > 0) {
                setStreamerName(playerData[0].username);
              }
            }
          }
        }
      } catch (error) {
        console.error("Error fetching streaming data:", error);
        setSelectedOption(null);
      }
    };

    fetchStreamingData();
  }, [matchId, accessToken, user, tournamentId]);

  const handleSaveUrl = async () => {
    const body = {
      matchId,
      tournamentId,
      streamerId: user.playerId,
      streamingType: "VOD",
      streamingLink: url,
    };

    try {
      if (matchStreamingId) {
        const response = await fetch(
          api_v3_update_streaming_by_match(matchStreamingId),
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify(body),
          }
        );
        if (!response.ok) throw new Error("Error updating streaming");
        const data = await response.json();
        setIsUrlSaved(true);
      } else {
        const response = await fetch(api_v3_create_streaming_by_match(), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(body),
        });
        if (!response.ok) throw new Error("Error creating streaming");
        const data = await response.json();
        setMatchStreamingId(data.matchStreamingId);
        setIsUrlSaved(true);
      }
    } catch (error) {
      console.error("Error saving streaming:", error);
    }
  };

  const handleDateTimeChange = async (newDate) => {
    setDateTime(newDate);
    setShowDateTimePicker(false);

    const streamingType = selectedOption === "directo" ? "LIVE" : "LIVE-VOD";
    const streamingDate = newDate.toISOString();

    const body = {
      matchId,
      tournamentId,
      streamerId: user.playerId,
      streamingType,
      streamingDate,
    };

    try {
      if (matchStreamingId) {
        const response = await fetch(
          api_v3_update_streaming_by_match(matchStreamingId),
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify(body),
          }
        );
        if (!response.ok) throw new Error("Error updating streaming");
      } else {
        const response = await fetch(api_v3_create_streaming_by_match(), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(body),
        });
        if (!response.ok) throw new Error("Error creating streaming");
        const data = await response.json();
        setMatchStreamingId(data.matchStreamingId);
      }
    } catch (error) {
      console.error("Error saving streaming:", error);
    }
  };

  const deleteStreaming = async () => {
    if (matchStreamingId) {
      try {
        const response = await fetch(
          api_v3_delete_streaming_by_match(matchStreamingId),
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );
        if (!response.ok) throw new Error("Error deleting streaming");

        // Reset state
        setMatchStreamingId(null);
        setSelectedOption(null);
        setDateTime(null);
        setShowDateTimePicker(false);
        setUrl("");
        setIsUrlSaved(false);
        setStreamerName("");
      } catch (error) {
        console.error("Error deleting streaming:", error);
      }
    } else {
      // Just reset state if no matchStreamingId
      setSelectedOption(null);
      setDateTime(null);
      setShowDateTimePicker(false);
      setUrl("");
      setIsUrlSaved(false);
      setStreamerName("");
    }
  };

  const handleFutureSelectedOption = (option) => {
    setSelectedOption(option);
    setShowDateTimePicker(true);
    setStreamerName(user.username);
  };

  return {
    selectedOption,
    setSelectedOption,
    dateTime,
    showDateTimePicker,
    setShowDateTimePicker,
    url,
    setUrl,
    isUrlSaved,
    matchStreamingId,
    streamerName,
    isStreamer,
    handleSaveUrl,
    handleDateTimeChange,
    deleteStreaming,
    handleFutureSelectedOption,
  };
};

export default useStreamingData;
