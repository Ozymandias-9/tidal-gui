import {
  pointerWithin,
  DndContext,
  useSensor,
  useSensors,
  PointerSensor,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Icon } from "@iconify/react";
import TidalElement from "../domain/tidal-element/TidalElement";

type ElementsMap = { [key: string]: TidalElement };

function EdgeDropZone({
  id,
  position,
  onClick,
}: {
  id: string;
  position: "before" | "after";
  onClick: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `${id}::${position}`,
    data: {
      targetId: id,
      type: "edge",
      position,
    },
  });

  return (
    <div ref={setNodeRef} className="relative h-2 w-full -my-1 z-10" onClick={onClick}>
      {isOver && (
        <div className="absolute inset-x-0 top-1/2 h-0.5 bg-text-active -translate-y-1/2 transition-all" />
      )}
    </div>
  );
}

function TreeItem(props: {
  id: string;
  elements: ElementsMap;
  selectedElementId: string;
  updateSelectedElementId: (newId: string) => void;
  index?: number;
  lastChildren?: boolean;
}) {
  const {
    id,
    elements,
    selectedElementId,
    updateSelectedElementId,
    index = 0,
    lastChildren,
  } = props;
  const currentElement = elements[id];
  const isSelected = selectedElementId == id;

  const {
    attributes,
    listeners,
    setNodeRef: setDragRef,
    transform,
    isDragging,
    active,
  } = useDraggable({
    id,
    data: { ...currentElement, index },
  });

  const { isOver, setNodeRef: setDropRef } = useDroppable({
    id: `${id}::inside`,
    data: { ...currentElement, targetId: id, type: "inside", index },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div style={id !== "root" ? style : {}}>
      {!(
        active?.id === id ||
        (active?.data.current?.parentId === currentElement.parentId &&
          active?.data.current?.index === index - 1)
      ) && <EdgeDropZone id={id} position="before" onClick={() => updateSelectedElementId(id)} />}
      <div
        ref={setDropRef}
        key={id}
        className={`cursor-grab ${isOver && id !== "root" ? "bg-bg-active" : ""} ${isSelected ? "bg-bg-active/50" : ""}`}
      >
        <div
          ref={setDragRef}
          {...listeners}
          {...attributes}
          onClick={() => updateSelectedElementId(id)}
          className={`hover:bg-bg-active flex items-center gap-2 ${isSelected ? "bg-bg-active" : ""} px-4 relative`}
        >
          {isSelected && (
            <div className="w-0.75 h-full rounded-r-md bg-text-active absolute top-0 -left-px"></div>
          )}
          <Icon
            icon="lucide:cuboid"
            className={`${isSelected ? "text-text-active" : "text-muted"}`}
          />
          <h1>{id}</h1>
        </div>
        <div className={`flex justify-start items-stretch pl-3`}>
          {currentElement.children.length > 0 && (
            <div className="w-px self-stretch bg-border shrink-0 rounded-full"></div>
          )}
          <div className="w-full">
            {currentElement.children.map((childId: string, index: number) => (
              <TreeItem
                key={childId}
                id={childId}
                elements={elements}
                selectedElementId={selectedElementId}
                updateSelectedElementId={updateSelectedElementId}
                index={index}
                lastChildren={index === currentElement.children.length - 1}
              />
            ))}
          </div>
        </div>
      </div>
      {lastChildren && active?.id !== id && (
        <EdgeDropZone id={id} position="after" onClick={() => updateSelectedElementId(id)} />
      )}
    </div>
  );
}

export default function TreeView(props: {
  elements: ElementsMap;
  selectedElementId: string;
  updateSelectedElementId: (newId: string) => void;
  updateElements: (newElements: ElementsMap) => void;
}) {
  const { elements, selectedElementId, updateSelectedElementId, updateElements } = props;

  // Used to avoid bugs when trying to select an element instead of dragging
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 15,
      },
    }),
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === "root") return;

    const activeId = active.id as string;
    const { targetId, type, position } = over.data.current as any;

    if (activeId === targetId) return;

    if (isDescendant(activeId, targetId, elements)) return;

    const nextElements = Object.entries(elements).reduce(
      (acc, [key, value]) => {
        acc[key] = value.clone();
        return acc;
      },
      {} as Record<string, TidalElement>,
    );

    const activeEl = nextElements[activeId];
    const oldParentId = activeEl.parentId;
    const oldParent = nextElements[oldParentId];

    oldParent.removeChildren(activeId);
    nextElements[oldParentId] = oldParent;

    let newParentId: string;

    if (type === "inside") {
      newParentId = targetId;
      const newParent = nextElements[newParentId];

      newParent.addChildren(activeId);
      nextElements[newParentId] = newParent;
    } else {
      let newIndex: number;
      newParentId = nextElements[targetId].parentId;
      const newParent = nextElements[newParentId];
      const targetIndex = newParent.children.indexOf(targetId);
      newIndex = position === "before" ? targetIndex : targetIndex + 1;

      newParent.addChildren(activeId, newIndex);
      nextElements[newParentId] = newParent;
    }

    activeEl.parentId = newParentId;
    nextElements[activeId] = activeEl;

    updateElements(nextElements);
  }

  // Helper function to prevent circular trees
  function isDescendant(parentId: string, childId: string, elements: ElementsMap): boolean {
    const child = elements[childId];
    if (!child || !child.parentId) return false;
    if (child.parentId === parentId) return true;
    return isDescendant(parentId, child.parentId, elements);
  }

  // Collision detection is used to make sure the edges are receiving the over events correctly
  return (
    <DndContext onDragEnd={handleDragEnd} collisionDetection={pointerWithin} sensors={sensors}>
      {
        <TreeItem
          id="root"
          elements={elements}
          selectedElementId={selectedElementId}
          updateSelectedElementId={updateSelectedElementId}
        />
      }
    </DndContext>
  );
}
