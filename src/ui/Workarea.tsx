import React from "react";
import TidalElement from "../domain/tidal-element/TidalElement";

const VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function SelectionOverlay({ target }: { target: TidalElement | null }) {
  if (!target?.ref.current) return null;

  const rect = target.ref.current.getBoundingClientRect();

  return (
    <div
      style={{
        position: "fixed",
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        outline: "2px solid #0088ff",
        outlineOffset: -2,
        pointerEvents: "none",
        zIndex: 50,
      }}
    />
  );
}

export default function Workarea(props: {
  elements: Record<string, TidalElement>;
  selectedElementId: string;
  updateSelectedElementId: (id: string) => void;
}) {
  const { elements, selectedElementId, updateSelectedElementId } = props;

  function renderElement(id: string): React.ReactNode {
    const el = elements[id];
    if (!el) return null;

    const Component = el.element.tag as React.ElementType;
    const isVoid = typeof Component === "string" && VOID_ELEMENTS.has(Component);

    const props = {
      ref: el.ref,
      key: el.id,
      style: el.element.style ?? {},
      ...el.element.attributes,
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation();
        updateSelectedElementId(id);
      },
    };

    if (isVoid) {
      return React.createElement(Component, props);
    }

    return React.createElement(Component, props, el.children.map(renderElement));
  }

  return (
    <div
      style={{
        backgroundImage: "url('/canva.svg')",
        backgroundSize: "400px 400px",
        backgroundRepeat: "repeat",
      }}
      className="w-full h-full flex flex-1 p-10 justify-center items-center"
    >
      <div className="w-full h-full bg-bg/60 border border-border rounded-md overflow-hidden">
        {renderElement("root")}
        <SelectionOverlay target={elements[selectedElementId]} />
      </div>
    </div>
  );
}
