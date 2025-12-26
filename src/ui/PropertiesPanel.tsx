import { Icon } from "@iconify/react";

export default function PropertiesPanel() {
  return (
    <div className="min-w-72 flex flex-col gap-4 border-l border-border">
      <header className="flex justify-between items-center h-12 border-b border-border px-4">
        <h1>Properties</h1>
        <Icon icon="lucide:x" className="text-gray-500" />
      </header>
      <div className="flex flex-col gap-2">
        <h2 className="text-sm px-4">Dimensions</h2>
      </div>
    </div>
  );
}
