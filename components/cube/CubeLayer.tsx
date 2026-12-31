"use client";

import { CubeCursor } from "./CubeCursor";
import { Loader } from "./Loader";
import { LogoTurn } from "./LogoTurn";
import "./cube.css";

/** The wireframe cube: loader, flight to the menu, logo turn and the cube that follows the mouse. */
export function CubeLayer() {
  return (
    <>
      <Loader />
      <LogoTurn />
      <CubeCursor />
    </>
  );
}
