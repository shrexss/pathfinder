import { useState } from "react";
import Map from "./Map";

export default function App() {
  const [floor, setFloor] = useState(1);
  return <Map floor={floor} onFloorChange={setFloor} />;
}