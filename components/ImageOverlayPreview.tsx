'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Lock, RotateCw, Trash2 } from 'lucide-react';
import { RenderResult, renderPostToCanvas } from '@/editor/canvasRenderer';
import {
  CANVAS_SIZES,
  ImageBackgroundTransform,
  PostDesignState,
  StoredAsset,
  TextOverlayLayer,
} from '@/types/studio';

interface ImageOverlayPreviewProps {
  state: PostDesignState;
  assetsMap: Map<string, StoredAsset>;
  renderWidth?: number;
  previewZoom?: number; // 0.6..2.0 (affects viewport zoom only, never export)
  showSafeGuides?: boolean;
  selectedLayerId: string | null;
  selectedStickerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onSelectSticker: (id: string | null) => void;
  onUpdateLayerLive: (id: string, patch: Partial<TextOverlayLayer>) => void;
  onCommitLayerUpdate: (id: string, patch: Partial<TextOverlayLayer>) => void;
  onDeleteLayer: (id: string) => void;
  onUpdateBgTransformLive: (patch: Partial<ImageBackgroundTransform>) => void;
  onCommitBgTransform: (patch: Partial<ImageBackgroundTransform>) => void;
  onMoveSticker: (id: string, x: number, y: number) => void;
  onRenderInfo?: (info: RenderResult) => void;
}

type DragSession =
  | {
      kind: 'move-layer';
      layerId: string;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
      lastPatch: Partial<TextOverlayLayer>;
    }
  | {
      kind: 'resize-layer';
      mode: 'width' | 'height' | 'both';
      layerId: string;
      startX: number;
      startY: number;
      origW: number;
      origH: number;
      lastPatch: Partial<TextOverlayLayer>;
    }
  | {
      kind: 'rotate-layer';
      layerId: string;
      centerX: number;
      centerY: number;
      lastPatch: Partial<TextOverlayLayer>;
    }
  | {
      kind: 'move-bg';
      startX: number;
      startY: number;
      origOffsetX: number;
      origOffsetY: number;
      lastPatch: Partial<ImageBackgroundTransform>;
    }
  | {
      kind: 'move-sticker';
      stickerId: string;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
    };

export const ImageOverlayPreview: React.FC<ImageOverlayPreviewProps> = ({
  state,
  assetsMap,
  renderWidth = 720,
  previewZoom = 1,
  showSafeGuides = true,
  selectedLayerId,
  selectedStickerId,
  onSelectLayer,
  onSelectSticker,
  onUpdateLayerLive,
  onCommitLayerUpdate,
  onDeleteLayer,
  onUpdateBgTransformLive,
  onCommitBgTransform,
  onMoveSticker,
  onRenderInfo,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragSession | null>(null);
  const [isInteracting, setIsInteracting] = useState(false);

  const spec = CANVAS_SIZES[state.canvasSize] || CANVAS_SIZES.square;
  const aspectStyle = `${spec.width} / ${spec.height}`;
  const overlay = state.imageOverlay;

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

  const startMoveLayer = (e: React.PointerEvent, layer: TextOverlayLayer) => {
    e.stopPropagation();
    onSelectSticker(null);
    onSelectLayer(layer.id);
    if (layer.locked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      kind: 'move-layer',
      layerId: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: layer.x,
      origY: layer.y,
      lastPatch: { x: layer.x, y: layer.y },
    };
    setIsInteracting(true);
  };

  const startResizeLayer = (
    e: React.PointerEvent,
    layer: TextOverlayLayer,
    mode: 'width' | 'height' | 'both'
  ) => {
    e.stopPropagation();
    if (layer.locked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      kind: 'resize-layer',
      mode,
      layerId: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      origW: layer.widthPct,
      origH: layer.heightPct,
      lastPatch: { widthPct: layer.widthPct, heightPct: layer.heightPct },
    };
    setIsInteracting(true);
  };

  const startRotateLayer = (e: React.PointerEvent, layer: TextOverlayLayer) => {
    e.stopPropagation();
    if (layer.locked || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const centerX = rect.left + (layer.x / 100) * rect.width;
    const centerY = rect.top + (layer.y / 100) * rect.height;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      kind: 'rotate-layer',
      layerId: layer.id,
      centerX,
      centerY,
      lastPatch: { rotation: layer.rotation },
    };
    setIsInteracting(true);
  };

  const startMoveBackground = (e: React.PointerEvent) => {
    if (!overlay || overlay.bgTransform.locked || !overlay.bgTransform.visible) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      kind: 'move-bg',
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: overlay.bgTransform.offsetX,
      origOffsetY: overlay.bgTransform.offsetY,
      lastPatch: {
        offsetX: overlay.bgTransform.offsetX,
        offsetY: overlay.bgTransform.offsetY,
      },
    };
    setIsInteracting(true);
  };

  const startMoveSticker = (
    e: React.PointerEvent,
    stickerId: string,
    origX: number,
    origY: number
  ) => {
    e.stopPropagation();
    onSelectLayer(null);
    onSelectSticker(stickerId);
    if (overlay?.decorationsLocked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      kind: 'move-sticker',
      stickerId,
      startX: e.clientX,
      startY: e.clientY,
      origX,
      origY,
    };
    setIsInteracting(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const sess = dragRef.current;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!sess || !rect || !rect.width || !rect.height) return;

    if (sess.kind === 'move-layer') {
      const dxPct = ((e.clientX - sess.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - sess.startY) / rect.height) * 100;
      const nextX = Math.max(4, Math.min(96, Math.round((sess.origX + dxPct) * 10) / 10));
      const nextY = Math.max(4, Math.min(96, Math.round((sess.origY + dyPct) * 10) / 10));
      const patch = { x: nextX, y: nextY };
      sess.lastPatch = patch;
      onUpdateLayerLive(sess.layerId, patch);
    } else if (sess.kind === 'resize-layer') {
      const dxPct = ((e.clientX - sess.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - sess.startY) / rect.height) * 100;
      const patch: Partial<TextOverlayLayer> = {};
      if (sess.mode === 'width' || sess.mode === 'both') {
        patch.widthPct = Math.max(20, Math.min(94, Math.round((sess.origW + dxPct * 2) * 10) / 10));
      }
      if (sess.mode === 'height' || sess.mode === 'both') {
        patch.heightPct = Math.max(8, Math.min(85, Math.round((sess.origH + dyPct * 2) * 10) / 10));
      }
      sess.lastPatch = patch;
      onUpdateLayerLive(sess.layerId, patch);
    } else if (sess.kind === 'rotate-layer') {
      const deg =
        Math.atan2(e.clientY - sess.centerY, e.clientX - sess.centerX) * (180 / Math.PI) + 90;
      let normalized = Math.round(deg);
      if (normalized > 180) normalized -= 360;
      if (normalized < -180) normalized += 360;
      if (Math.abs(normalized) <= 3) normalized = 0; // gentle snap to 0 deg
      const patch = { rotation: normalized };
      sess.lastPatch = patch;
      onUpdateLayerLive(sess.layerId, patch);
    } else if (sess.kind === 'move-bg') {
      const dxPct = ((e.clientX - sess.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - sess.startY) / rect.height) * 100;
      const offsetX = Math.max(-50, Math.min(50, Math.round((sess.origOffsetX + dxPct) * 10) / 10));
      const offsetY = Math.max(-50, Math.min(50, Math.round((sess.origOffsetY + dyPct) * 10) / 10));
      const patch = { offsetX, offsetY };
      sess.lastPatch = patch;
      onUpdateBgTransformLive(patch);
    } else if (sess.kind === 'move-sticker') {
      const dxPct = ((e.clientX - sess.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - sess.startY) / rect.height) * 100;
      const nextX = Math.max(4, Math.min(96, Math.round((sess.origX + dxPct) * 10) / 10));
      const nextY = Math.max(4, Math.min(96, Math.round((sess.origY + dyPct) * 10) / 10));
      onMoveSticker(sess.stickerId, nextX, nextY);
    }
  };

  const handlePointerUp = () => {
    const sess = dragRef.current;
    dragRef.current = null;
    setIsInteracting(false);
    if (!sess) return;

    if (sess.kind === 'move-layer' || sess.kind === 'resize-layer' || sess.kind === 'rotate-layer') {
      onCommitLayerUpdate(sess.layerId, sess.lastPatch);
    } else if (sess.kind === 'move-bg') {
      onCommitBgTransform(sess.lastPatch);
    }
  };

  return (
    <div className="w-full overflow-auto rounded-xl">
      <div
        ref={stageRef}
        style={{
          aspectRatio: aspectStyle,
          width: `${Math.round(previewZoom * 100)}%`,
          minWidth: '100%',
          touchAction:
            overlay && !overlay.bgTransform.locked && overlay.bgTransform.visible
              ? 'none'
              : 'pan-y',
        }}
        onPointerDown={startMoveBackground}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={() => {
          if (!isInteracting) {
            onSelectLayer(null);
            onSelectSticker(null);
          }
        }}
        className={`relative mx-auto overflow-hidden select-none bg-[#F5F1EB] shadow-lg ring-1 ring-black/15 dark:ring-white/15 ${
          overlay && !overlay.bgTransform.locked && overlay.bgTransform.visible
            ? 'cursor-grab active:cursor-grabbing'
            : ''
        }`}
      >
        <canvas
          ref={canvasRef}
          className="block h-full w-full object-contain pointer-events-none"
          aria-label="ছবি টেমপ্লেট এডিটর ক্যানভাস"
        />

        {/* Safe-area guides overlay (editor only, never exported) */}
        {showSafeGuides && (
          <div className="pointer-events-none absolute inset-0">
            <div
              className="absolute border border-dashed border-[#8B1E24]/35"
              style={{ left: '5%', right: '5%', top: '5%', bottom: '5%' }}
            />
            <div
              className="absolute left-[5%] right-[5%] border-t border-dotted border-amber-600/35"
              style={{ top: '11%' }}
            />
            <div
              className="absolute left-[5%] right-[5%] border-t border-dotted border-amber-600/35"
              style={{ top: '89%' }}
            />
          </div>
        )}

        {/* Interactive Sticker Hitboxes */}
        {overlay?.decorationsVisible !== false &&
          state.stickers.map((st) => {
            const isSelected = st.id === selectedStickerId;
            const pctSize = Math.max(8, (st.size / 1080) * 100);
            return (
              <button
                key={st.id}
                type="button"
                onPointerDown={(e) => startMoveSticker(e, st.id, st.x, st.y)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectLayer(null);
                  onSelectSticker(st.id);
                }}
                aria-label={`${st.label} স্টিকার`}
                style={{
                  left: `${st.x}%`,
                  top: `${st.y}%`,
                  width: `${pctSize}%`,
                  height: `${pctSize * (spec.width / spec.height)}%`,
                  transform: 'translate(-50%, -50%)',
                  touchAction: 'none',
                }}
                className={`absolute rounded-lg ${
                  isSelected
                    ? 'ring-2 ring-[#8B1E24] bg-[#8B1E24]/10'
                    : 'hover:ring-1 hover:ring-black/25'
                }`}
              />
            );
          })}

        {/* Interactive Text Layer Boxes (Drag / Resize / Rotate) */}
        {overlay?.layers
          .filter((l) => l.visible)
          .map((layer) => {
            const isSelected = layer.id === selectedLayerId;
            return (
              <div
                key={layer.id}
                onPointerDown={(e) => startMoveLayer(e, layer)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSticker(null);
                  onSelectLayer(layer.id);
                }}
                style={{
                  left: `${layer.x}%`,
                  top: `${layer.y}%`,
                  width: `${layer.widthPct}%`,
                  height: `${layer.heightPct}%`,
                  transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
                  touchAction: layer.locked ? 'auto' : 'none',
                }}
                className={`absolute flex items-center justify-center rounded-md transition-shadow ${
                  isSelected
                    ? layer.locked
                      ? 'ring-2 ring-amber-600 bg-amber-500/5'
                      : 'ring-2 ring-[#8B1E24] bg-[#8B1E24]/[0.04] cursor-grab active:cursor-grabbing'
                    : 'hover:ring-1 hover:ring-[#8B1E24]/40 cursor-pointer'
                }`}
              >
                {isSelected && (
                  <>
                    {/* Layer status / quick delete toolbar */}
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      className="absolute -top-9 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-lg bg-[#171717]/90 px-2 py-1 text-[10px] font-semibold text-white shadow-md whitespace-nowrap"
                    >
                      {layer.locked && <Lock className="h-3 w-3 text-amber-300" />}
                      <span>{layer.nameBn}</span>
                      {!layer.locked && (
                        <button
                          type="button"
                          aria-label="স্তর মুছুন"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteLayer(layer.id);
                          }}
                          className="ml-1 flex h-5 w-5 items-center justify-center rounded bg-[#8B1E24] text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>

                    {!layer.locked && (
                      <>
                        {/* Rotate Handle (spaced below bottom resize handle to prevent hitbox overlap) */}
                        <button
                          type="button"
                          aria-label="টেক্সট ঘোরান"
                          onPointerDown={(e) => startRotateLayer(e, layer)}
                          style={{ touchAction: 'none' }}
                          className="absolute -bottom-13 left-1/2 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full border border-white bg-[#8B1E24] text-white shadow-md cursor-grab"
                        >
                          <RotateCw className="h-3.5 w-3.5" />
                        </button>

                        {/* Right Width Handle (44px touch target around crisp bar) */}
                        <div
                          onPointerDown={(e) => startResizeLayer(e, layer, 'width')}
                          style={{ touchAction: 'none' }}
                          className="absolute -right-5 top-1/2 flex h-11 w-10 -translate-y-1/2 cursor-ew-resize items-center justify-center"
                        >
                          <span className="h-6 w-2 rounded-full border border-[#8B1E24] bg-white shadow-sm" />
                        </div>

                        {/* Bottom Height Handle */}
                        <div
                          onPointerDown={(e) => startResizeLayer(e, layer, 'height')}
                          style={{ touchAction: 'none' }}
                          className="absolute -bottom-5 left-1/2 flex h-10 w-11 -translate-x-1/2 cursor-ns-resize items-center justify-center"
                        >
                          <span className="h-2 w-6 rounded-full border border-[#8B1E24] bg-white shadow-sm" />
                        </div>

                        {/* Bottom-Right Corner Resize Handle (width + height) */}
                        <div
                          onPointerDown={(e) => startResizeLayer(e, layer, 'both')}
                          style={{ touchAction: 'none' }}
                          className="absolute -bottom-5 -right-5 flex h-11 w-11 cursor-nwse-resize items-center justify-center"
                        >
                          <span className="h-4 w-4 rounded-full border-2 border-[#8B1E24] bg-white shadow-md" />
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
};
