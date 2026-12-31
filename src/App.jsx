import { useState } from "react";
import { MathPortal } from "./components/MathPortal";
import { GamesPortal } from "./components/GamesPortal";
export default function App() {
  const [view, setView] = useState("math");
  if (view === "games") {
    return <GamesPortal onExitToMath={() => setView("math")} />;
  }
  return <MathPortal onUnlockGames={() => setView("games")} />;
}
