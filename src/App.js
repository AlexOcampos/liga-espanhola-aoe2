import React from "react";
import "./App.css";

import { BrowserRouter as Router, Switch, Route } from "react-router-dom";
import { Navbar, Sidebar } from "./components";
import {
  Error,
  Home,
  HallOfFamePage,
  About,
  Players,
  Temp3,
  Temp4,
  Temp5InfoPage,
  RegistersListPage,
  Match,
  FeaturedGames,
  FeaturedGamesPoster,
  Group,
  AdminHome,
  AdminDivisions,
  AdminRegistrations,
  AdminGroupPlayers,
  AdminMatches,
  Temp5PlayoffPage,
  HallOfFamePageT5,
  RegisterT6Page,
  RegisterT6OkPage,
  BigAnnouncement,
  Profile,
} from "./pages/index";

function App() {
  return (
    <Router>
      <Navbar />
      <Sidebar />
      {/* <Notification /> */}
      <Switch>
        <Route exact path="/announcement">
          <BigAnnouncement />
        </Route>
        <Route exact path="/">
          <Home />
        </Route>
        <Route exact path="/profile">
          <Profile />
        </Route>
        <Route exact path="/player/:playerId">
          <Profile />
        </Route>
        <Route exact path="/about">
          <About />
        </Route>
        <Route exact path="/hall-of-fame">
          <HallOfFamePage />
        </Route>
        <Route exact path="/register-extended-t7">
          <RegisterT6Page />
        </Route>
        <Route exact path="/register-ok">
          <RegisterT6OkPage />
        </Route>
        <Route exact path="/hall-of-fame-t5">
          <HallOfFamePageT5 />
        </Route>
        <Route exact path="/temporada-3">
          <Temp3 />
        </Route>
        <Route exact path="/players">
          <Players />
        </Route>
        <Route exact path="/temporada-4">
          <Temp4 />
        </Route>
        {/*<Route exact path="/registrations-t5-extended">
          <RegisterT5 />
        </Route>
         <Route exact path="/temporada-5">
          <Temp5 />
        </Route> */}
        <Route exact path="/info-temporada-5">
          <Temp5InfoPage />
        </Route>
        <Route exact path="/registers/:seasonId">
          <RegistersListPage />
        </Route>
        <Route exact path="/playoffs-t5">
          <Temp5PlayoffPage />
        </Route>
        <Route path="/season/:seasonId/group/:groupId">
          <Group />
        </Route>
        <Route exact path="/match/:matchId">
          <Match />
        </Route>
        <Route exact path="/featured-games">
          <FeaturedGames />
        </Route>
        {/* ========================== ADMIN PAGES ========================== */}
        <Route exact path="/admin">
          <AdminHome />
        </Route>
        <Route exact path="/admin/registrations">
          <AdminRegistrations />
        </Route>
        <Route exact path="/admin/divisions">
          <AdminDivisions />
        </Route>
        <Route exact path="/admin/matches">
          <AdminMatches />
        </Route>
        <Route exact path="/admin/group/:groupId">
          <AdminGroupPlayers />
        </Route>
        {/*< Route exact path="/admin/groups">
          <AdminGroups />
        </Route>
        <Route
          exact
          path="/admin/classification/season/:seasonId/group/:groupId"
        >
          <AdminClassification />
        </Route> */}
        <Route exact path="/admin/featured-games">
          <FeaturedGamesPoster />
        </Route>
        <Route exact path="*">
          <Error />
        </Route>
      </Switch>
      {/* <Footer /> */}
    </Router>
  );
}

export default App;
