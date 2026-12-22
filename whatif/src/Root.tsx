import React from "react";
import { Composition } from "remotion";
import { Cone } from "./cone";
export const Root: React.FC = () => (
  <Composition id="Cone" component={Cone} durationInFrames={1800} fps={30} width={1080} height={1920} />
);
