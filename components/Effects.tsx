"use client";

import { CanvasLayer } from "@/components/canvas/CanvasLayer";
import { CubeLayer } from "@/components/cube/CubeLayer";
import { MotionLayer } from "@/components/motion/MotionLayer";

/** The motion, canvas and cube layers. They find their targets through data attributes. */
export function Effects() {
  return (
    <>
      <MotionLayer />
      <CanvasLayer />
      <CubeLayer />
    </>
  );
}
