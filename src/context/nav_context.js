import React, { useContext, useReducer, useCallback, useEffect } from "react";
import axios from "axios";
import reducer from "../reducers/nav_reducer";
import { api_v3_user_detail } from "../utils/constants";
import {
  persistAuthTokens,
  clearAuthSession,
  subscribeAuthSession,
} from "../utils/authSession";
import {
  SIDEBAR_OPEN,
  SIDEBAR_CLOSE,
  NAVBAR_OPEN,
  NAVBAR_CLOSE,
  NOTIFICATION_OPEN,
  NOTIFICATION_CLOSE,
  SET_AUTH_TOKENS,
  REFRESH_USER,
  SET_USER,
} from "../actions";

const initialState = {
  isSidebarOpen: false,
  isNavbarOpen: true,
  isNotificationOpen: false,
  accessToken: localStorage.getItem("access_token") || "",
  refreshToken: localStorage.getItem("refresh_token") || "",
  user: null,
};

const NavContext = React.createContext();

export const NavProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const openSidebar = () => {
    console.log(`Open sidebar`);
    dispatch({ type: SIDEBAR_OPEN });
  };

  const closeSidebar = () => {
    dispatch({ type: SIDEBAR_CLOSE });
  };

  const openNavbar = () => {
    console.log(`Open Navbar`);
    dispatch({ type: NAVBAR_OPEN });
  };

  const closeNavbar = () => {
    dispatch({ type: NAVBAR_CLOSE });
  };

  const openNotification = () => {
    console.log(`Open Notification`);
    dispatch({ type: NOTIFICATION_OPEN });
  };

  const closeNotification = () => {
    dispatch({ type: NOTIFICATION_CLOSE });
  };

  const refreshUser = useCallback(async () => {
    var access_token = state.accessToken || localStorage.getItem("access_token");
    if (!access_token) {
      return;
    }

    const config = {
      headers: { Authorization: `Bearer ${access_token}` },
    };

    try {
      const response = await axios.get(api_v3_user_detail(), config);
      const user = response.data;

      localStorage.setItem("user", JSON.stringify(user));

      window.clarity?.("identify", String(user.playerId));

      dispatch({ type: REFRESH_USER, payload: user });
    } catch (error) {
      console.error(`Error getting user detail: ${error}`);
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (!error.response) {
          console.log(
            "Network Error: No se pudo establecer una conexión con el servidor."
          );
        } else if (status === 401 || status === 403 || status === 404) {
          clearAuthSession();
        } else {
          console.log(
            `Error HTTP: ${status} - ${error.response.statusText}`
          );
        }
      }
    }
  }, [state.accessToken]);

  useEffect(() => {
    return subscribeAuthSession((event) => {
      if (event.type === "tokens") {
        dispatch({
          type: SET_AUTH_TOKENS,
          payload: {
            accessToken: event.accessToken,
            refreshToken: event.refreshToken,
          },
        });
      } else if (event.type === "clear") {
        dispatch({
          type: SET_AUTH_TOKENS,
          payload: { accessToken: "", refreshToken: "" },
        });
        dispatch({ type: REFRESH_USER, payload: null });
      }
    });
  }, []);

  useEffect(() => {
    const accessToken = localStorage.getItem("access_token");
    if (accessToken) {
      refreshUser();
    }
  }, [refreshUser]);

  const setAuthTokens = (access_token, refresh_token) => {
    persistAuthTokens(access_token, refresh_token);
  };

  const setUser = (user) => {
    dispatch({ type: SET_USER, payload: user });
  };

  return (
    <NavContext.Provider
      value={{
        ...state,
        openSidebar,
        closeSidebar,
        openNavbar,
        closeNavbar,
        openNotification,
        closeNotification,
        setAuthTokens,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </NavContext.Provider>
  );
};

export const useNavContext = () => {
  return useContext(NavContext);
};
