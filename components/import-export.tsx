"use client";

import { ReactNode, useRef } from "react";
import { Task } from "@/types/task";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

interface ImportExportProps {
  tasks: Task[];
  onImport: (tasks: Task[]) => void;
  children: ReactNode;
}

export function ImportExport({ tasks, onImport, children }: ImportExportProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string);
        if (!Array.isArray(parsed)) throw new Error("Invalid tasks file");
        const normalized = parsed.filter((task) => task?.title).map((task) => ({
          ...task,
          id: task.id ?? crypto.randomUUID(),
          createdAt: task.createdAt ?? new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          completed: Boolean(task.completed),
          tags: Array.isArray(task.tags) ? task.tags : [],
          priority: ["low", "medium", "high"].includes(task.priority) ? task.priority : "medium"
        }));
        onImport(normalized as Task[]);
      } catch (error) {
        console.error(error);
        window.alert("We couldn't import that file. Please check it is a valid FocusBoard export.");
      } finally {
        if (inputRef.current) {
          inputRef.current.value = "";
        }
      }
    };
    reader.readAsText(file);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `focusboard-tasks-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="application/json"
        className="sr-only"
        onChange={handleImport}
      />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={handleExport}>Export tasks</DropdownMenuItem>
          <DropdownMenuItem
            onSelect={(event) => {
              event.preventDefault();
              inputRef.current?.click();
            }}
          >
            Import tasks
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
