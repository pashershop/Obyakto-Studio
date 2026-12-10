'use client';

import React, { useEffect, useRef, useState } from 'react';
import { RenderResult, renderPostToCanvas } from '@/editor/canvasRenderer';
import { CANVAS_SIZES, PostDesignState, StoredAsset } from '@/types/studio';

interface PostCanvasPreviewProps {
  state: PostDesignState;
  assetsMap: Map<string, StoredAsset>;
  renderWidth?: number;
  className?: string;
  interactive?: boolean;
  selectedStickerId?: string | null;
  onSelectSticker?: (id: string | null) => void;
  onMoveSticker?: (id: string, x: number, y: number) => void;
  onRenderInfo?: (info: RenderResult) => void;
}

export const PostCanvasPreview: React.FC<PostCanvasPreviewProps> = ({
  state,
  assetsMap,
  renderWidth = 640,
  className = '',
  interactive = false,
  selectedStickerId = null,
  onSelectSticker,
  onMoveSticker,
  onRenderInfo,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    stickerId: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const spec = CANVAS_SIZES[state.canvasSize] || CANVAS_SIZES.square;
  const aspectStyle = `${spec.width} / ${spec.height}`;

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      if (!canvasRef.current || cancelled) return;
      const result = await renderPostToCanvas(canvasRef.current, state, assetsMap, renderWidth);
      if (!cancelled && onRenderInfo) {
        onRenderInfo(result);
      }
    }, 16);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [state, assetsMap, renderWidth, onRenderInfo]);

  const handlePointerDownSticker = (
    e: React.PointerEvent<HTMLButtonElement>,
    stickerId: string,
    origX: number,
    origY: number
  ) => {
    if (!interactive) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    onSelectSticker?.(stickerId);
    dragRef.current = {
      stickerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX,
      origY,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !dragRef.current || !containerRef.current || !onMoveSticker) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dxPct = ((e.clientX - dragRef.current.startClientX) / rect.width) * 100;
    const dyPct = ((e.clientY - dragRef.current.startClientY) / rect.height) * 100;

    const nextX = Math.max(4, Math.min(96, Math.round((dragRef.current.origX + dxPct) * 10) / 10));
    const nextY = Math.max(4, Math.min(96, Math.round((dragRef.current.origY + dyPct) * 10) / 10));

    onMoveSticker(dragRef.current.stickerId, nextX, nextY);
  };

  const handlePointerUp = () => {
    dragRef.current = null;
    setIsDragging(false);
  };

  const containerClass = `relative block w-full overflow-hidden select-none bg-[#F5F1EB] ${className}`;

  if (!interactive) {
    return (
      <span ref={containerRef as React.RefObject<HTMLSpanElement>} style={{ aspectRatio: aspectStyle }} className={containerClass}>
        <canvas
          ref={canvasRef}
          className="block h-full w-full object-contain"
          aria-label="পোস্ট প্রিভিউ ক্যানভাস"
        />
      </span>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{ aspectRatio: aspectStyle }}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={() => {
        if (interactive && !isDragging) onSelectSticker?.(null);
      }}
      className={containerClass}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full object-contain"
        aria-label="পোস্ট প্রিভিউ ক্যানভাস"
      />

      {state.stickers.map((st) => {
        const isSelected = st.id === selectedStickerId;
        const pctSize = Math.max(8, (st.size / 1080) * 100);
        return (
          <button
            key={st.id}
            type="button"
            onPointerDown={(e) => handlePointerDownSticker(e, st.id, st.x, st.y)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectSticker?.(st.id);
            }}
            aria-label={`${st.label} স্টিকার সরান`}
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              width: `${pctSize}%`,
              height: `${pctSize * (spec.width / spec.height)}%`,
              transform: 'translate(-50%, -50%)',
              touchAction: 'none',
            }}
            className={`absolute rounded-lg transition-shadow ${
              isSelected
                ? 'ring-2 ring-[#8B1E24] ring-offset-1 bg-[#8B1E24]/10 cursor-grab active:cursor-grabbing'
                : 'hover:ring-1 hover:ring-black/30 cursor-pointer'
            }`}
          />
        );
      })}
    </div>
  );
};
