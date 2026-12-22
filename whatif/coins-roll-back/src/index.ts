import React from "react";
import { Composition, registerRoot } from "remotion";
import { CoinsRollBack } from "./videos/coins/Coins";
const Root: React.FC = () => React.createElement(Composition, {
  id: "CoinsRollBack", component: CoinsRollBack, durationInFrames: 1800, fps: 30, width: 1080, height: 1920,
});
registerRoot(Root);
