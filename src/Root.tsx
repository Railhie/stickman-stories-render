import React from "react";
import { Composition } from "remotion";
import { z } from "zod";
import { Shot, CheckReel, SceneCheck, DenseCheck, RailCheck, PickupCheck, DescentCheck, DENSE_FRAMES, CHECK_FRAMES, RAIL_FRAMES, PICKUP_FRAMES, DESCENT_FRAMES } from "./Shot";
import { DEFAULT_PROPS } from "./direction";

// Drag these in Remotion Studio (right panel, Props). The defaults render the shot exactly as designed.
export const hookSchema = z.object({
  bodyTurn: z.number().min(0).max(1).step(0.01),
  lampX: z.number().min(-3).max(3).step(0.05),
  cameraAngle: z.number().min(-30).max(30).step(1),
});

export const Root: React.FC = () => (
  <>
    <Composition id="Hook" component={Shot} schema={hookSchema} defaultProps={DEFAULT_PROPS} durationInFrames={1800} fps={30} width={1080} height={1920} />
    <Composition id="SceneCheck" component={SceneCheck} schema={hookSchema} defaultProps={DEFAULT_PROPS} durationInFrames={28} fps={30} width={1080} height={1920} />
    <Composition id="DenseCheck" component={DenseCheck} schema={hookSchema} defaultProps={DEFAULT_PROPS} durationInFrames={DENSE_FRAMES.length} fps={30} width={1080} height={1920} />
    <Composition id="RailCheck" component={RailCheck} schema={hookSchema} defaultProps={DEFAULT_PROPS} durationInFrames={RAIL_FRAMES.length} fps={30} width={1080} height={1920} />
    <Composition id="PickupCheck" component={PickupCheck} schema={hookSchema} defaultProps={DEFAULT_PROPS} durationInFrames={PICKUP_FRAMES.length} fps={30} width={1080} height={1920} />
    <Composition id="DescentCheck" component={DescentCheck} schema={hookSchema} defaultProps={DEFAULT_PROPS} durationInFrames={DESCENT_FRAMES.length} fps={30} width={1080} height={1920} />
    <Composition id="CheckReel" component={CheckReel} schema={hookSchema} defaultProps={DEFAULT_PROPS} durationInFrames={CHECK_FRAMES} fps={15} width={1080} height={1920} />
  </>
);
