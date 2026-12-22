import React from "react";
import { Composition, registerRoot } from "remotion";
import { BridgeShort } from "./videos/bridge/Bridge";
const Root: React.FC = () => <Composition id="BridgeShort" component={BridgeShort} durationInFrames={300} fps={30} width={1080} height={1920} />;
registerRoot(Root);
