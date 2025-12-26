import { useState } from "react";
import { Icon } from "@iconify/react";
import TidalElement from "./domain/tidal-element/TidalElement";
import TreeView from "./ui/TreeView";
import Workarea from "./ui/Workarea";
import PropertiesPanel from "./ui/PropertiesPanel";

function App() {
  const [elements, setElements] = useState<{ [key: string]: TidalElement }>({
    root: new TidalElement(
      "root",
      {
        tag: "div",
        style: {
          width: "100%",
          height: "100%",
        },
      },
      ["header_1", "body_1"],
    ),
    header_1: new TidalElement(
      "header_1",
      {
        tag: "div",
        style: {
          width: "100%",
          height: "48px",
          background: "#f00",
          borderBottom: "1px solid blue",
          overflow: "hidden",
        },
      },
      ["logo_1"],
      "root",
    ),
    body_1: new TidalElement(
      "body_1",
      {
        tag: "div",
        style: {
          width: "100%",
          height: "50%",
          background: "#0ff",
        },
      },
      [],
      "root",
    ),
    logo_1: new TidalElement(
      "logo_1",
      {
        tag: "img",
        style: { width: "50px", height: "50px" },
        attributes: {
          src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT-c74Hi0T2ujy71F6-2R_Ako_1yJzITqsqUg&s",
        },
      },
      [],
      "header_1",
    ),
  });
  const [selectedElementId, setSelectedElementId] = useState("root");

  return (
    <div className="w-screen h-screen flex overflow-hidden">
      <div className="min-w-72 flex flex-col gap-4 border-r border-border">
        <header className="flex items-center h-12 border-b border-border">
          <h1 className="px-4">Tidal</h1>
        </header>
        <div className="flex flex-col gap-2">
          <h2 className="uppercase text-sm font-medium text-muted px-4">Navigation</h2>
          <TreeView
            elements={elements}
            selectedElementId={selectedElementId}
            updateSelectedElementId={(x) => setSelectedElementId(x)}
            updateElements={(x) => setElements(x)}
          />
        </div>
      </div>
      <div className="flex flex-col w-full h-full">
        <div className="h-12 flex flex-col border-b border-border shrink-0">
          <div className="flex justify-center items-center h-full">
            <div className="flex gap-2 items-center bg-border/30 px-8 py-1 text-sm w-auto rounded-md self-center">
              flight-deck-hub.av.ge.com
              <Icon icon="lucide:chevron-down" />
            </div>
          </div>
        </div>
        <div className="flex flex-1">
          <Workarea
            elements={elements}
            selectedElementId={selectedElementId}
            updateSelectedElementId={(x) => setSelectedElementId(x)}
          />
          <PropertiesPanel />
        </div>
      </div>
    </div>
  );
}

export default App;
