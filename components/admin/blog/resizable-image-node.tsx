import { NodeViewWrapper } from "@tiptap/react";
import React, { useCallback, useEffect, useRef, useState } from "react";

export default function ResizableImageNode(props: any) {
  const [isResizing, setIsResizing] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLSpanElement>(null);

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = useCallback(
    (e: MouseEvent) => {
      if (!isResizing || !imgRef.current || !containerRef.current) return;
      const containerBounds = containerRef.current.getBoundingClientRect();
      const newWidth = e.clientX - containerBounds.left;
      
      // Minimum width 50px
      if (newWidth > 50) {
        props.updateAttributes({ width: `${newWidth}px` });
      }
    },
    [isResizing, props]
  );

  useEffect(() => {
    if (isResizing) {
      window.addEventListener("mousemove", resize);
      window.addEventListener("mouseup", stopResizing);
    } else {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    }
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [isResizing, resize, stopResizing]);

  return (
    <NodeViewWrapper
      as="span"
      ref={containerRef}
      className="relative inline-block group align-bottom m-1"
      style={{ width: props.node.attrs.width || "auto" }}
    >
      <img
        ref={imgRef}
        src={props.node.attrs.src}
        alt={props.node.attrs.alt}
        className={`max-w-full h-auto ${props.selected ? "outline outline-2 outline-brand-500" : ""}`}
        style={{ width: "100%", display: "block" }}
      />
      
      <div
        onMouseDown={startResizing}
        className={`absolute bottom-0 right-0 w-4 h-4 bg-brand-500 border-2 border-white rounded-full cursor-nwse-resize opacity-0 group-hover:opacity-100 transition-opacity z-10 translate-x-1/2 translate-y-1/2 shadow-sm ${isResizing ? "opacity-100" : ""}`}
        title="Tarik untuk mengubah ukuran"
      />
    </NodeViewWrapper>
  );
}
