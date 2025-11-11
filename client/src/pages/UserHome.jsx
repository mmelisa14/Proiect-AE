import React, { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const UserHome = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <div style={{ textAlign: "center", marginTop: "3rem" }}>
      <h1>Bine ai venit, {user ? user.name : "utilizator"}!</h1>
      <button onClick={logout}>Deconectare</button>
    </div>
  );
};

export default UserHome;
