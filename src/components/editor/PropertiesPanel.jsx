import React, { useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Copy,
  Trash2,
  ArrowUp,
  ArrowDown,
  Link as LinkIcon,
  RefreshCw,
} from 'lucide-react';
import { resolveAssetUrl } from '../../api/client';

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
  const isBilingualMultiPage = (doc.editableContent?.pages?.length || 0) > 1;

  const updateStyle = (patch) => onUpdateElement(el.id, { style: patch }, true);

  return (
    <div className="p-4 space-y-4 text-sm overflow-y-auto h-full">
      {/* Header & Quick Actions */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
        <div>
          <div className="text-xs font-bold text-slate-900 capitalize">{el.type} Properties</div>
          <div className="text-[11px] text-slate-500 font-mono-tabular">
            {el.semanticRole || 'element'} · z:{el.zIndex || 1}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Bring Forward"
            onClick={() => onUpdateElement(el.id, { zIndex: (el.zIndex || 1) + 1 }, true)}
            className="btn btn-sm btn-outline-secondary p-1"
          >
            <ArrowUp size={13} />
          </button>
          <button
            type="button"
            title="Send Backward"
            onClick={() => onUpdateElement(el.id, { zIndex: Math.max(1, (el.zIndex || 1) - 1) }, true)}
            className="btn btn-sm btn-outline-secondary p-1"
          >
            <ArrowDown size={13} />
          </button>
          <button
            type="button"
            title="Duplicate"
            onClick={() => onDuplicateElement(el.id)}
            className="btn btn-sm btn-outline-secondary p-1"
          >
            <Copy size={13} />
          </button>
          <button
            type="button"
            title="Delete"
            onClick={() => onDeleteElement(el.id)}
            className="btn btn-sm btn-outline-danger p-1"
          >
            <Trash2 size={13} />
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

      {/* Position & Dimensions */}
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
                max={72}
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
              <label className="form-label text-xs text-slate-600 mb-1">Fill Color</label>
              <input
                type="color"
                className="form-control form-control-color w-100"
                value={s.backgroundColor && s.backgroundColor !== 'transparent' ? s.backgroundColor : '#FFFFFF'}
                onChange={(e) => updateStyle({ backgroundColor: e.target.value })}
              />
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

      {/* Shape / Divider Controls */}
      {(el.type === 'shape' || el.type === 'divider') && (
        <div className="space-y-2.5 pt-2 border-t border-slate-200">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="form-label text-xs text-slate-600 mb-1">Fill Color</label>
              <input
                type="color"
                className="form-control form-control-color w-100"
                value={s.backgroundColor || '#6E479E'}
                onChange={(e) =>
                  updateStyle({ backgroundColor: e.target.value, backgroundGradient: undefined })
                }
              />
            </div>
            <div>
              <label className="form-label text-xs text-slate-600 mb-1">Rotation (deg)</label>
              <input
                type="number"
                className="form-control form-control-sm tabular-nums"
                value={s.rotation || 0}
                onChange={(e) => updateStyle({ rotation: Number(e.target.value) })}
              />
            </div>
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
              <label className="form-label text-xs text-slate-600 mb-1">Opacity</label>
              <input
                type="number"
                step={0.1}
                min={0.1}
                max={1}
                className="form-control form-control-sm tabular-nums"
                value={s.opacity ?? 1}
                onChange={(e) => updateStyle({ opacity: Number(e.target.value) })}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
