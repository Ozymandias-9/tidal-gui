import React from "react";

type ElementDefinition = {
  tag: React.ElementType;
  style?: React.CSSProperties;
  attributes?: Record<string, any>;
};

export default class TidalElement {
  id: string;
  element: ElementDefinition;
  children: string[];
  parentId: string;
  metadata: object;
  ref: React.RefObject<Element | null>;

  constructor(
    id: string,
    element: ElementDefinition,
    children: string[] = [],
    parentId: string = "",
    metadata: object = {},
  ) {
    this.ref = React.createRef<Element>();

    this.id = id;
    this.element = element;
    this.children = children;
    this.parentId = parentId;
    this.metadata = metadata;
  }

  /**
   * Insert a child at a specific index.
   * If index is out of bounds, it clamps to valid range.
   * No-op if child already exists.
   */
  addChildren(childId: string, index?: number) {
    if (this.children.includes(childId)) return;

    const safeIndex =
      typeof index === "number" && Number.isFinite(index) ? index : this.children.length;

    const i = Math.max(0, Math.min(safeIndex, this.children.length));
    this.children.splice(i, 0, childId);
  }

  /**
   * Remove a child by id.
   * No-op if not found.
   */
  removeChildren(childId: string) {
    const index = this.children.indexOf(childId);
    if (index === -1) return;

    this.children.splice(index, 1);
  }

  /**
   * Move an existing child to a new index.
   * No-op if child not found or index is the same.
   */
  rearrangeChildren(childId: string, newIndex: number) {
    const oldIndex = this.children.indexOf(childId);
    if (oldIndex === -1) return;

    const targetIndex = Math.max(0, Math.min(newIndex, this.children.length - 1));

    if (oldIndex === targetIndex) return;

    this.children.splice(oldIndex, 1);
    this.children.splice(targetIndex, 0, childId);
  }

  clone(overrides?: Partial<TidalElement>) {
    return new TidalElement(
      overrides?.id ?? this.id,
      overrides?.element ?? this.element,
      overrides?.children ?? [...this.children], // Ensure array is shallow copied
      overrides?.parentId ?? this.parentId,
      overrides?.metadata ?? { ...this.metadata },
    );
  }
}
