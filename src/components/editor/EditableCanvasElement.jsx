import React, { useEffect, useRef, useState } from 'react';
import { Move } from 'lucide-react';
import { StaticElementVisual, sanitizeRichHtml } from '../renderer/DocumentPageRenderer';

export default function EditableCanvasElement({
  element,
  isSelected,
  zoom,
  gridSnap = 4,
  onSelect,
  onUpdate,
}) {
  const [isEditingText, setIsEditingText] = useState(false);
  const textRef = useRef(null);
  const interactionRef = useRef(null);

  const isTextLike = element.type === 'text' || element.type === 'header' || element.type === 'footer';

  useEffect(() => {
    if (!isSelected) {
      setIsEditingText(false);
    }
  }, [isSelected]);

  useEffect(() => {
    if (isEditingText && textRef.current) {
      textRef.current.focus();
    }
  }, [isEditingText]);

  const snap = (val) => Math.round(val / gridSnap) * gridSnap;

  const startDrag = (e) => {
    if (isEditingText || element.locked) return;
    e.stopPropagation();
    onSelect(element.id);

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = element.x;
    const origY = element.y;

    interactionRef.current = { moved: false };

    const handleMove = (mv) => {
      const dx = (mv.clientX - startX) / zoom;
      const dy = (mv.clientY - startY) / zoom;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        interactionRef.current.moved = true;
      }
      onUpdate(
        element.id,
        {
          x: snap(origX + dx),
          y: snap(origY + dy),
        },
        false
      );
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      if (interactionRef.current?.moved) {
        onUpdate(element.id, {}, true);
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const startResize = (e, corner) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { x: element.x, y: element.y, w: element.w, h: element.h };

    const handleMove = (mv) => {
      const dx = (mv.clientX - startX) / zoom;
      const dy = (mv.clientY - startY) / zoom;
      let nextX = orig.x;
      let nextY = orig.y;
      let nextW = orig.w;
      let nextH = orig.h;

      if (corner.includes('e')) nextW = Math.max(24, snap(orig.w + dx));
      if (corner.includes('s')) nextH = Math.max(16, snap(orig.h + dy));
      if (corner.includes('w')) {
        const w = Math.max(24, snap(orig.w - dx));
        nextX = orig.x + (orig.w - w);
        nextW = w;
      }
      if (corner.includes('n')) {
        const h = Math.max(16, snap(orig.h - dy));
        nextY = orig.y + (orig.h - h);
        nextH = h;
      }

      onUpdate(element.id, { x: nextX, y: nextY, w: nextW, h: nextH }, false);
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      onUpdate(element.id, {}, true);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleTextBlur = () => {
    if (!textRef.current) return;
    const nextHtml = sanitizeRichHtml(textRef.current.innerHTML);
    const nextText = textRef.current.innerText;
    onUpdate(element.id, { html: nextHtml, text: nextText }, true);
    setIsEditingText(false);
  };

  const s = element.style || {};
  const rot = s.rotation ? `rotate(${s.rotation}deg)` : undefined;

  return (
    <div
      onPointerDown={startDrag}
      onDoubleClick={(e) => {
        if (isTextLike && !element.locked) {
          e.stopPropagation();
          onSelect(element.id);
          setIsEditingText(true);
        }
      }}
      style={{
        position: 'absolute',
        left: `${element.x}px`,
        top: `${element.y}px`,
        width: `${element.w}px`,
        height: `${element.h}px`,
        zIndex: element.zIndex || 1,
        transform: rot,
        cursor: isEditingText ? 'text' : element.locked ? 'default' : 'move',
        outline: isSelected ? '2px solid #5B3B8C' : '1px dashed transparent',
        outlineOffset: '1px',
        boxSizing: 'border-box',
      }}
      className="group hover:outline-purple-300"
    >
      {isEditingText && isTextLike ? (
        <div
          ref={textRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={handleTextBlur}
          onPointerDown={(e) => e.stopPropagation()}
          className="doc-editable-rich focus:outline-none"
          style={{
            width: '100%',
            height: '100%',
            fontFamily: s.fontFamily || "'DM Sans', 'Noto Sans Devanagari', sans-serif",
            fontSize: `${s.fontSize || 13}px`,
            fontWeight: s.fontWeight || '400',
            fontStyle: s.fontStyle || 'normal',
            textDecoration: s.textDecoration || 'none',
            color: s.color || '#1E293B',
            backgroundColor: s.backgroundColor || 'rgba(255,255,255,0.92)',
            textAlign: s.textAlign || 'left',
            lineHeight: s.lineHeight ?? 1.5,
            letterSpacing: s.letterSpacing ? `${s.letterSpacing}px` : undefined,
            padding: `${s.padding ?? 4}px`,
            borderRadius: s.borderRadius || '0px',
            overflow: 'auto',
          }}
          dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(element.html || element.text || '') }}
        />
      ) : (
        <StaticElementVisual element={element} />
      )}

      {/* Selection Handles & Drag Badge */}
      {isSelected && !isEditingText && (
        <>
          <div
            className="position-absolute d-flex align-items-center gap-1 px-1.5 py-0.5 text-white rounded shadow-sm"
            style={{
              top: '-22px',
              left: '0px',
              fontSize: '10px',
              backgroundColor: '#5B3B8C',
              zIndex: 99,
              whiteSpace: 'nowrap',
            }}
          >
            <Move size={10} />
            <span>{element.type}</span>
            {isTextLike && <span className="opacity-75">· Double-click to edit</span>}
          </div>

          {!element.locked &&
            ['nw', 'ne', 'sw', 'se'].map((corner) => {
              const posStyle = {
                nw: { top: -5, left: -5, cursor: 'nwse-resize' },
                ne: { top: -5, right: -5, cursor: 'nesw-resize' },
                sw: { bottom: -5, left: -5, cursor: 'nesw-resize' },
                se: { bottom: -5, right: -5, cursor: 'nwse-resize' },
              }[corner];
              return (
                <div
                  key={corner}
                  onPointerDown={(e) => startResize(e, corner)}
                  style={{
                    position: 'absolute',
                    width: '10px',
                    height: '10px',
                    backgroundColor: '#FFFFFF',
                    border: '2px solid #5B3B8C',
                    borderRadius: '2px',
                    zIndex: 100,
                    ...posStyle,
                  }}
                />
              );
            })}
        </>
      )}
    </div>
  );
}
