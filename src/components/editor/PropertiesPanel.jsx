import React, { useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignCenterHorizontal,
  AlignEndHorizontal,
  FlipHorizontal2,
  FlipVertical2,
  Lock,
  Unlock,
  List,
  ListOrdered,
  Copy,
  Trash2,
  ArrowUp,
  ArrowDown,
  ArrowUpToLine,
  ArrowDownToLine,
  Link as LinkIcon,
  RefreshCw,
} from 'lucide-react';
import { resolveAssetUrl } from '../../api/client';
import { COLOR_PRESETS, SHAPE_CATEGORIES } from '../../shared/shapeCatalog';

const FONT_OPTIONS = [
  { label: 'Noto Sans Devanagari (Hindi)', value: "'Noto Sans Devanagari', sans-serif" },
  { label: 'Noto Serif Devanagari (Hindi Serif)', value: "'Noto Serif Devanagari', serif" },
  { label: 'Plus Jakarta Sans (Display)', value: "'Plus Jakarta Sans', sans-serif" },
  { label: 'DM Sans (Body)', value: "'DM Sans', sans-serif" },
  { label: 'JetBrains Mono (Tabular)', value: "'JetBrains Mono', monospace" },
];

const SPECIAL_CHARS = ['।', '॥', '»', '•', '–', '—', '₹', '©', '™', '°'];

export default function PropertiesPanel({
  doc,
  activePage,
  selectedElement,
  assets,
  onUpdateElement,
  onDeleteElement,
  onDuplicateElement,
  onAlignElement,
  onReorderElement,
  onApplySharedToAllPages,
  onUpdatePageConfig,
  onUpdatePageProps,
}) {
  const [linkInput, setLinkInput] = useState('');
  const [showLinkBox, setShowLinkBox] = useState(false);

  const execFormat = (cmd, val = null) => {
    document.execCommand(cmd, false, val);
  };

  if (!selectedElement) {
    const cfg = doc.pageConfiguration || {
      size: 'A4',
      orientation: 'portrait',
      margins: { top: 15, right: 15, bottom: 15, left: 15 },
      showPageNumbers: true,
    };

    return (
      <div className="p-4 space-y-4 text-sm">
        <div>
          <h3 className="text-sm font-bold text-slate-900 m-0">Page &amp; Layout Settings</h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-0">
            Select any element on the canvas to edit its properties, or configure page settings below.
          </p>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-200">
          <div>
            <label className="form-label text-xs font-semibold text-slate-700">Page Size</label>
            <select
              className="form-select form-select-sm"
              value={cfg.size}
              onChange={(e) => onUpdatePageConfig({ size: e.target.value })}
            >
              <option value="A4">A4 (210 × 297 mm)</option>
              <option value="Letter">Letter (8.5 × 11 in)</option>
              <option value="Legal">Legal (8.5 × 14 in)</option>
            </select>
          </div>

          <div>
            <label className="form-label text-xs font-semibold text-slate-700">Orientation</label>
            <select
              className="form-select form-select-sm"
              value={cfg.orientation}
              onChange={(e) => onUpdatePageConfig({ orientation: e.target.value })}
            >
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {['top', 'right', 'bottom', 'left'].map((side) => (
              <div key={side}>
                <label className="form-label text-xs text-slate-600 capitalize mb-1">
                  Margin {side} (mm)
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  className="form-control form-control-sm tabular-nums"
                  value={cfg.margins?.[side] ?? 15}
                  onChange={(e) =>
                    onUpdatePageConfig({
                      margins: { ...cfg.margins, [side]: Number(e.target.value) },
                    })
                  }
                />
              </div>
            ))}
          </div>

          <div>
            <label className="form-label text-xs font-semibold text-slate-700">
              Page Background Color
            </label>
            <input
              type="color"
              className="form-control form-control-color w-100"
              value={activePage?.backgroundColor || '#FFFFFF'}
              onChange={(e) => onUpdatePageProps({ backgroundColor: e.target.value })}
            />
          </div>

          <div>
            <label className="form-label text-xs font-semibold text-slate-700">
              Active Page Language
            </label>
            <select
              className="form-select form-select-sm"
              value={activePage?.language || 'en'}
              onChange={(e) =>
                onUpdatePageProps({
                  language: e.target.value,
                  label: `Page ${activePage.pageNumber} · ${
                    e.target.value === 'hi' ? 'Hindi (हिन्दी)' : 'English'
                  }`,
                })
              }
            >
              <option value="hi">Hindi (हिन्दी)</option>
              <option value="en">English</option>
            </select>
          </div>

          <div className="form-check">
            <input
              id="pageNumCheck"
              type="checkbox"
              className="form-check-input"
              checked={Boolean(cfg.showPageNumbers)}
              onChange={(e) => onUpdatePageConfig({ showPageNumbers: e.target.checked })}
            />
            <label htmlFor="pageNumCheck" className="form-check-label text-xs text-slate-700">
              Show page numbers
            </label>
          </div>
        </div>
      </div>
    );
  }

  const el = selectedElement;
  const s = el.style || {};
  const isTextLike = el.type === 'text' || el.type === 'header' || el.type === 'footer';
  const isShapeLike = el.type === 'shape' || el.type === 'divider';
  const isBilingualMultiPage = (doc.editableContent?.pages?.length || 0) > 1;
  const fillMode = s.fillType || (s.backgroundGradient ? 'gradient' : s.backgroundColor === 'transparent' ? 'none' : 'solid');

  const updateStyle = (patch) => onUpdateElement(el.id, { style: patch }, true);

  return (
    <div className="p-4 space-y-4 text-sm overflow-y-auto h-full">
      {/* Header & Quick Actions */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
        <div className="min-w-0">
          <div className="text-xs font-bold text-slate-900 capitalize truncate">
            {isShapeLike ? `Shape · ${el.shapeKind || 'rect'}` : `${el.type} Properties`}
          </div>
          <div className="text-[11px] text-slate-500 font-mono-tabular">
            {el.semanticRole || 'element'} · z:{el.zIndex || 1}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            title={el.locked ? 'Unlock Layer' : 'Lock Layer'}
            onClick={() => onUpdateElement(el.id, { locked: !el.locked }, true)}
            className={`btn btn-sm p-1 ${el.locked ? 'btn-danger' : 'btn-outline-secondary'}`}
          >
            {el.locked ? <Lock size={13} /> : <Unlock size={13} />}
          </button>
          <button
            type="button"
            title="Duplicate (Ctrl+D)"
            onClick={() => onDuplicateElement(el.id)}
            className="btn btn-sm btn-outline-secondary p-1"
          >
            <Copy size={13} />
          </button>
          <button
            type="button"
            title="Delete (Del)"
            onClick={() => onDeleteElement(el.id)}
            className="btn btn-sm btn-outline-danger p-1"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Figma-Style Alignment & Layer Order */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-1">
          {[
            { id: 'left', title: 'Align Left', Icon: AlignStartVertical },
            { id: 'center-h', title: 'Align Horizontal Center', Icon: AlignCenterVertical },
            { id: 'right', title: 'Align Right', Icon: AlignEndVertical },
            { id: 'top', title: 'Align Top', Icon: AlignStartHorizontal },
            { id: 'center-v', title: 'Align Vertical Middle', Icon: AlignCenterHorizontal },
            { id: 'bottom', title: 'Align Bottom', Icon: AlignEndHorizontal },
          ].map(({ id, title, Icon }) => (
            <button
              key={id}
              type="button"
              title={title}
              disabled={Boolean(el.locked)}
              onClick={() => onAlignElement(el.id, id)}
              className="btn btn-sm btn-outline-secondary p-1.5 flex-1 d-flex justify-content-center"
            >
              <Icon size={13} />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Send to Back"
            onClick={() => onReorderElement(el.id, 'back')}
            className="btn btn-sm btn-outline-secondary py-1 px-1.5 flex-1 d-flex align-items-center justify-content-center gap-1 text-[11px]"
          >
            <ArrowDownToLine size={12} />
            <span>Back</span>
          </button>
          <button
            type="button"
            title="Send Backward (Ctrl+[)"
            onClick={() => onReorderElement(el.id, 'backward')}
            className="btn btn-sm btn-outline-secondary p-1.5"
          >
            <ArrowDown size={12} />
          </button>
          <button
            type="button"
            title="Bring Forward (Ctrl+])"
            onClick={() => onReorderElement(el.id, 'forward')}
            className="btn btn-sm btn-outline-secondary p-1.5"
          >
            <ArrowUp size={12} />
          </button>
          <button
            type="button"
            title="Bring to Front"
            onClick={() => onReorderElement(el.id, 'front')}
            className="btn btn-sm btn-outline-secondary py-1 px-1.5 flex-1 d-flex align-items-center justify-content-center gap-1 text-[11px]"
          >
            <ArrowUpToLine size={12} />
            <span>Front</span>
          </button>
        </div>
      </div>

      {/* Bilingual Shared Design Sync */}
      {isBilingualMultiPage && el.sharedGroupKey && (
        <div className="p-2.5 rounded-lg bg-[#F3EFFA] border border-[#D8C9EE] space-y-1.5">
          <div className="text-xs font-semibold text-[#5B3B8C]">Shared Bilingual Element</div>
          <p className="text-[11px] text-slate-600 m-0">
            Apply layout, logo, color, or card styling changes to both Hindi &amp; English pages while keeping text independent.
          </p>
          <button
            type="button"
            onClick={() => onApplySharedToAllPages(el.id)}
            className="btn btn-sm w-100 text-white d-flex align-items-center justify-content-center gap-1.5 text-xs"
            style={{ backgroundColor: '#5B3B8C', borderColor: '#5B3B8C' }}
          >
            <RefreshCw size={12} />
            <span>Apply Design to Both Languages</span>
          </button>
        </div>
      )}

      {/* Transform: Position, Size, Rotation, Flip */}
      <div className="space-y-2 pt-2 border-t border-slate-200">
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { key: 'x', label: 'X' },
            { key: 'y', label: 'Y' },
            { key: 'w', label: 'W' },
            { key: 'h', label: 'H' },
          ].map((coord) => (
            <div key={coord.key}>
              <label className="text-[11px] text-slate-500 block">{coord.label}</label>
              <input
                type="number"
                className="form-control form-control-sm px-1.5 font-mono-tabular text-xs"
                value={Math.round(el[coord.key] || 0)}
                onChange={(e) => onUpdateElement(el.id, { [coord.key]: Number(e.target.value) }, true)}
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-1.5 items-end">
          <div>
            <label className="text-[11px] text-slate-500 block">Angle (°)</label>
            <input
              type="number"
              className="form-control form-control-sm px-1.5 font-mono-tabular text-xs"
              value={Math.round(s.rotation || 0)}
              onChange={(e) => updateStyle({ rotation: Number(e.target.value) })}
            />
          </div>
          <button
            type="button"
            onClick={() => updateStyle({ flipX: !s.flipX })}
            className={`btn btn-sm py-1 text-xs d-flex align-items-center justify-content-center gap-1 ${
              s.flipX ? 'btn-dark' : 'btn-outline-secondary'
            }`}
            title="Flip Horizontal"
          >
            <FlipHorizontal2 size={13} />
            <span>Flip H</span>
          </button>
          <button
            type="button"
            onClick={() => updateStyle({ flipY: !s.flipY })}
            className={`btn btn-sm py-1 text-xs d-flex align-items-center justify-content-center gap-1 ${
              s.flipY ? 'btn-dark' : 'btn-outline-secondary'
            }`}
            title="Flip Vertical"
          >
            <FlipVertical2 size={13} />
            <span>Flip V</span>
          </button>
        </div>
      </div>

      {/* Text / Header / Footer Controls */}
      {isTextLike && (
        <div className="space-y-3 pt-2 border-t border-slate-200">
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-1.5">Rich Text &amp; Lists</div>
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                title="Bold"
                onMouseDown={(e) => {
                  e.preventDefault();
                  execFormat('bold');
                }}
                onClick={() => updateStyle({ fontWeight: s.fontWeight === '700' ? '400' : '700' })}
                className={`btn btn-sm p-1.5 ${s.fontWeight === '700' ? 'btn-dark' : 'btn-outline-secondary'}`}
              >
                <Bold size={13} />
              </button>
              <button
                type="button"
                title="Italic"
                onMouseDown={(e) => {
                  e.preventDefault();
                  execFormat('italic');
                }}
                onClick={() => updateStyle({ fontStyle: s.fontStyle === 'italic' ? 'normal' : 'italic' })}
                className={`btn btn-sm p-1.5 ${s.fontStyle === 'italic' ? 'btn-dark' : 'btn-outline-secondary'}`}
              >
                <Italic size={13} />
              </button>
              <button
                type="button"
                title="Underline"
                onMouseDown={(e) => {
                  e.preventDefault();
                  execFormat('underline');
                }}
                onClick={() =>
                  updateStyle({ textDecoration: s.textDecoration === 'underline' ? 'none' : 'underline' })
                }
                className={`btn btn-sm p-1.5 ${
                  s.textDecoration === 'underline' ? 'btn-dark' : 'btn-outline-secondary'
                }`}
              >
                <Underline size={13} />
              </button>
              <button
                type="button"
                title="Bullet List"
                onMouseDown={(e) => {
                  e.preventDefault();
                  execFormat('insertUnorderedList');
                }}
                className="btn btn-sm btn-outline-secondary p-1.5"
              >
                <List size={13} />
              </button>
              <button
                type="button"
                title="Numbered List"
                onMouseDown={(e) => {
                  e.preventDefault();
                  execFormat('insertOrderedList');
                }}
                className="btn btn-sm btn-outline-secondary p-1.5"
              >
                <ListOrdered size={13} />
              </button>
              <button
                type="button"
                title="Insert Hyperlink"
                onClick={() => setShowLinkBox((v) => !v)}
                className="btn btn-sm btn-outline-secondary p-1.5"
              >
                <LinkIcon size={13} />
              </button>
            </div>

            {showLinkBox && (
              <div className="flex gap-1 mt-2">
                <input
                  type="url"
                  className="form-control form-control-sm text-xs"
                  placeholder="https://..."
                  value={linkInput}
                  onChange={(e) => setLinkInput(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (linkInput.startsWith('http://') || linkInput.startsWith('https://')) {
                      execFormat('createLink', linkInput);
                    }
                    setShowLinkBox(false);
                    setLinkInput('');
                  }}
                  className="btn btn-sm btn-primary text-xs"
                >
                  Add
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1">
            {[
              { align: 'left', Icon: AlignLeft },
              { align: 'center', Icon: AlignCenter },
              { align: 'right', Icon: AlignRight },
              { align: 'justify', Icon: AlignJustify },
            ].map(({ align, Icon }) => (
              <button
                key={align}
                type="button"
                onClick={() => updateStyle({ textAlign: align })}
                className={`btn btn-sm p-1.5 ${s.textAlign === align ? 'btn-dark' : 'btn-outline-secondary'}`}
              >
                <Icon size={13} />
              </button>
            ))}
          </div>

          <div>
            <label className="form-label text-xs font-semibold text-slate-700 mb-1">Font Family</label>
            <select
              className="form-select form-select-sm text-xs"
              value={s.fontFamily || "'DM Sans', sans-serif"}
              onChange={(e) => updateStyle({ fontFamily: e.target.value })}
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="form-label text-xs text-slate-600 mb-1">Font Size (px)</label>
              <input
                type="number"
                min={8}
                max={96}
                className="form-control form-control-sm tabular-nums"
                value={s.fontSize || 13}
                onChange={(e) => updateStyle({ fontSize: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="form-label text-xs text-slate-600 mb-1">Line Height</label>
              <input
                type="number"
                step={0.05}
                min={1}
                max={2.6}
                className="form-control form-control-sm tabular-nums"
                value={s.lineHeight ?? 1.5}
                onChange={(e) => updateStyle({ lineHeight: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="form-label text-xs text-slate-600 mb-1">Letter Spacing</label>
              <input
                type="number"
                step={0.5}
                min={-2}
                max={12}
                className="form-control form-control-sm tabular-nums"
                value={s.letterSpacing ?? 0}
                onChange={(e) => updateStyle({ letterSpacing: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="form-label text-xs text-slate-600 mb-1">Padding (px)</label>
              <input
                type="number"
                min={0}
                max={40}
                className="form-control form-control-sm tabular-nums"
                value={s.padding ?? 4}
                onChange={(e) => updateStyle({ padding: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="form-label text-xs text-slate-600 mb-1">Text Color</label>
              <input
                type="color"
                className="form-control form-control-color w-100"
                value={s.color || '#1E293B'}
                onChange={(e) => updateStyle({ color: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label text-xs text-slate-600 mb-1">Box Fill</label>
              <div className="flex gap-1">
                <input
                  type="color"
                  className="form-control form-control-color w-100"
                  value={s.backgroundColor && s.backgroundColor !== 'transparent' ? s.backgroundColor : '#FFFFFF'}
                  onChange={(e) => updateStyle({ backgroundColor: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => updateStyle({ backgroundColor: 'transparent' })}
                  className="btn btn-sm btn-outline-secondary text-[11px] px-1.5"
                  title="Clear Box Fill"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="form-label text-xs text-slate-600 mb-1">
              Insert Special Character (click while editing text)
            </label>
            <div className="flex flex-wrap gap-1">
              {SPECIAL_CHARS.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    execFormat('insertText', ch);
                  }}
                  className="btn btn-sm btn-outline-secondary px-2 py-0.5 text-xs"
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Image / Logo Card Controls */}
      {(el.type === 'image' || el.type === 'logo-card') && (
        <div className="space-y-3 pt-2 border-t border-slate-200">
          <div>
            <label className="form-label text-xs font-semibold text-slate-700 mb-1">
              Built-in Institutional Emblems
            </label>
            <select
              className="form-select form-select-sm text-xs"
              value={el.src?.startsWith('svg:') ? el.src : ''}
              onChange={(e) => {
                if (e.target.value) onUpdateElement(el.id, { src: e.target.value }, true);
              }}
            >
              <option value="">-- Select Built-In Logo --</option>
              <option value="svg:nic-logo">NIC Logo (White)</option>
              <option value="svg:nic-logo-dark">NIC Logo (Dark)</option>
              <option value="svg:digital-india">Digital India</option>
              <option value="svg:prayas-logo">PRAYAS Logo</option>
              <option value="svg:vias-logo">ViAS Logo</option>
            </select>
          </div>

          <div>
            <label className="form-label text-xs font-semibold text-slate-700 mb-1">
              Or Replace With Uploaded Asset
            </label>
            <div className="grid grid-cols-3 gap-1.5 max-h-40 overflow-y-auto p-1 bg-slate-50 rounded border border-slate-200">
              {assets.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => onUpdateElement(el.id, { src: a.dataUrl || a.url, alt: a.originalName }, true)}
                  className="p-1 bg-white border border-slate-200 rounded hover:border-[#5B3B8C] h-14 flex items-center justify-center"
                  title={a.originalName}
                >
                  <img
                    src={a.dataUrl || resolveAssetUrl(a.url)}
                    alt={a.originalName}
                    className="max-h-full max-w-full object-contain"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="form-label text-xs text-slate-600 mb-1">Border Radius</label>
              <input
                type="text"
                className="form-control form-control-sm text-xs"
                value={s.borderRadius || '0px'}
                onChange={(e) => updateStyle({ borderRadius: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label text-xs text-slate-600 mb-1">Border Color</label>
              <input
                type="color"
                className="form-control form-control-color w-100"
                value={s.borderColor || '#9E82C4'}
                onChange={(e) => updateStyle({ borderColor: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {/* Stat Cards Controls */}
      {el.type === 'stat-cards' && el.cards && (
        <div className="space-y-3 pt-2 border-t border-slate-200">
          <div className="text-xs font-semibold text-slate-700">Statistical Cards Content</div>
          {el.cards.map((card, idx) => (
            <div key={card.id || idx} className="p-2.5 rounded border border-slate-200 bg-slate-50 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  className="form-control form-control-sm text-xs"
                  value={card.label}
                  placeholder="Label"
                  onChange={(e) => {
                    const nextCards = el.cards.map((c, i) =>
                      i === idx ? { ...c, label: e.target.value } : c
                    );
                    onUpdateElement(el.id, { cards: nextCards }, true);
                  }}
                />
                <input
                  type="text"
                  className="form-control form-control-sm text-xs tabular-nums"
                  value={card.value}
                  placeholder="Value"
                  onChange={(e) => {
                    const nextCards = el.cards.map((c, i) =>
                      i === idx ? { ...c, value: e.target.value } : c
                    );
                    onUpdateElement(el.id, { cards: nextCards }, true);
                  }}
                />
              </div>
              <div className="flex items-center gap-2">
                <select
                  className="form-select form-select-sm text-xs"
                  value={card.iconKey}
                  onChange={(e) => {
                    const nextCards = el.cards.map((c, i) =>
                      i === idx ? { ...c, iconKey: e.target.value } : c
                    );
                    onUpdateElement(el.id, { cards: nextCards }, true);
                  }}
                >
                  <option value="pie">Pie Chart</option>
                  <option value="building">Ministry Building</option>
                  <option value="network">Network Nodes</option>
                  <option value="kpi">KPI Badge</option>
                </select>
                <input
                  type="color"
                  className="form-control form-control-color"
                  value={card.iconColor || '#6E479E'}
                  onChange={(e) => {
                    const nextCards = el.cards.map((c, i) =>
                      i === idx ? { ...c, iconColor: e.target.value } : c
                    );
                    onUpdateElement(el.id, { cards: nextCards }, true);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Table Editor Controls */}
      {el.type === 'table' && el.rows && (
        <div className="space-y-2.5 pt-2 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Table Cells</span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => {
                  const cols = el.rows[0]?.length || 2;
                  onUpdateElement(
                    el.id,
                    { rows: [...el.rows, Array(cols).fill('Cell')] },
                    true
                  );
                }}
                className="btn btn-sm btn-outline-secondary text-[11px] px-2 py-0.5"
              >
                + Row
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateElement(
                    el.id,
                    { rows: el.rows.map((r) => [...r, 'Col']) },
                    true
                  );
                }}
                className="btn btn-sm btn-outline-secondary text-[11px] px-2 py-0.5"
              >
                + Col
              </button>
            </div>
          </div>
          <div className="space-y-1.5 max-h-56 overflow-y-auto">
            {el.rows.map((row, rIdx) => (
              <div key={rIdx} className="flex gap-1">
                {row.map((cell, cIdx) => (
                  <input
                    key={cIdx}
                    type="text"
                    className="form-control form-control-sm text-xs px-1.5"
                    value={cell}
                    onChange={(e) => {
                      const nextRows = el.rows.map((r, ri) =>
                        ri === rIdx ? r.map((c, ci) => (ci === cIdx ? e.target.value : c)) : r
                      );
                      onUpdateElement(el.id, { rows: nextRows }, true);
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full Figma-Style Shape, Fill, Gradient & Stroke Controls */}
      {isShapeLike && (
        <div className="space-y-3 pt-2 border-t border-slate-200">
          <div>
            <label className="form-label text-xs font-semibold text-slate-700 mb-1">Shape Geometry</label>
            <select
              className="form-select form-select-sm text-xs"
              value={el.shapeKind || (el.type === 'divider' ? 'line' : 'rect')}
              onChange={(e) => {
                const nextKind = e.target.value;
                onUpdateElement(
                  el.id,
                  {
                    type: nextKind === 'line' ? 'divider' : 'shape',
                    shapeKind: nextKind,
                  },
                  true
                );
              }}
            >
              {SHAPE_CATEGORIES.map((cat) => (
                <optgroup key={cat.id} label={cat.label}>
                  {cat.items.map((item) => (
                    <option key={item.kind} value={item.kind}>
                      {item.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* Fill Mode */}
          <div>
            <label className="form-label text-xs font-semibold text-slate-700 mb-1">Fill</label>
            <div className="flex gap-1 p-1 bg-slate-100 rounded-md mb-2">
              {[
                { id: 'solid', label: 'Solid' },
                { id: 'gradient', label: 'Gradient' },
                { id: 'none', label: 'No Fill' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    updateStyle({
                      fillType: m.id,
                      backgroundColor: m.id === 'none' ? 'transparent' : s.backgroundColor === 'transparent' ? '#6E479E' : s.backgroundColor || '#6E479E',
                      backgroundGradient: m.id === 'gradient' ? undefined : undefined,
                    })
                  }
                  className={`flex-1 py-1 text-[11px] font-medium rounded border-0 ${
                    fillMode === m.id ? 'bg-white text-slate-900 shadow-sm' : 'bg-transparent text-slate-600'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {fillMode === 'solid' && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    className="form-control form-control-color"
                    value={s.backgroundColor && s.backgroundColor !== 'transparent' ? s.backgroundColor : '#6E479E'}
                    onChange={(e) =>
                      updateStyle({ fillType: 'solid', backgroundColor: e.target.value, backgroundGradient: undefined })
                    }
                  />
                  <input
                    type="text"
                    className="form-control form-control-sm font-mono-tabular text-xs"
                    value={s.backgroundColor || '#6E479E'}
                    onChange={(e) =>
                      updateStyle({ fillType: 'solid', backgroundColor: e.target.value, backgroundGradient: undefined })
                    }
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {COLOR_PRESETS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      title={hex}
                      onClick={() =>
                        updateStyle({ fillType: 'solid', backgroundColor: hex, backgroundGradient: undefined })
                      }
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 4,
                        backgroundColor: hex,
                        border: '1px solid #CBD5E1',
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {fillMode === 'gradient' && (
              <div className="space-y-2 p-2 rounded border border-slate-200 bg-slate-50">
                <div className="grid grid-cols-3 gap-1.5">
                  <div>
                    <label className="text-[10px] text-slate-500 block">Start</label>
                    <input
                      type="color"
                      className="form-control form-control-color w-100"
                      value={s.gradientStart || '#6E479E'}
                      onChange={(e) =>
                        updateStyle({ fillType: 'gradient', gradientStart: e.target.value, backgroundGradient: undefined })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">End</label>
                    <input
                      type="color"
                      className="form-control form-control-color w-100"
                      value={s.gradientEnd || '#D96497'}
                      onChange={(e) =>
                        updateStyle({ fillType: 'gradient', gradientEnd: e.target.value, backgroundGradient: undefined })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">Angle°</label>
                    <input
                      type="number"
                      min={0}
                      max={360}
                      className="form-control form-control-sm font-mono-tabular text-xs"
                      value={s.gradientAngle ?? 90}
                      onChange={(e) =>
                        updateStyle({ fillType: 'gradient', gradientAngle: Number(e.target.value), backgroundGradient: undefined })
                      }
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Stroke / Border */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <label className="form-label text-xs font-semibold text-slate-700 mb-0">Stroke &amp; Border</label>
            <div className="grid grid-cols-3 gap-1.5">
              <div>
                <label className="text-[10px] text-slate-500 block">Color</label>
                <input
                  type="color"
                  className="form-control form-control-color w-100"
                  value={s.borderColor || '#3B1E66'}
                  onChange={(e) => updateStyle({ borderColor: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 block">Width (px)</label>
                <input
                  type="number"
                  min={0}
                  max={24}
                  className="form-control form-control-sm tabular-nums text-xs"
                  value={s.borderWidth ?? 0}
                  onChange={(e) => updateStyle({ borderWidth: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 block">Style</label>
                <select
                  className="form-select form-select-sm text-xs"
                  value={s.borderStyle || 'solid'}
                  onChange={(e) => updateStyle({ borderStyle: e.target.value })}
                >
                  <option value="solid">Solid</option>
                  <option value="dashed">Dashed</option>
                  <option value="dotted">Dotted</option>
                </select>
              </div>
            </div>
          </div>

          {/* Corner Radius, Opacity & Shadow */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            <div>
              <label className="form-label text-xs text-slate-600 mb-1">Corner Radius</label>
              <input
                type="text"
                className="form-control form-control-sm text-xs"
                value={s.borderRadius || '0px'}
                onChange={(e) => updateStyle({ borderRadius: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label text-xs text-slate-600 mb-1">
                Opacity ({Math.round((s.opacity ?? 1) * 100)}%)
              </label>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                className="form-range mt-1"
                value={s.opacity ?? 1}
                onChange={(e) => updateStyle({ opacity: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="form-check">
            <input
              id="shapeShadowCheck"
              type="checkbox"
              className="form-check-input"
              checked={Boolean(s.shadow)}
              onChange={(e) => updateStyle({ shadow: e.target.checked })}
            />
            <label htmlFor="shapeShadowCheck" className="form-check-label text-xs text-slate-700">
              Drop Shadow
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
