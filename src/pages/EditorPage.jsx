import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Save,
  Eye,
  Download,
  RefreshCw,
  History,
  BookmarkPlus,
  Type,
  Heading1,
  Square,
  Minus,
  Table as TableIcon,
  BarChart3,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  loadDocumentForEdit,
  saveEditorDocument,
  setActivePageIndex,
  setSelectedElementId,
  setZoom,
  updateDocumentMeta,
  updatePageConfiguration,
  updatePageProperties,
  addPage,
  removePage,
  addElement,
  updateElement,
  applySharedDesignToAllPages,
  deleteElement,
  duplicateElement,
  copySelectedElement,
  pasteElement,
  undoEdit,
  redoEdit,
  restoreVersionContent,
  replaceLoadedDocument,
} from '../store/editorSlice';
import { fetchTemplates } from '../store/templatesSlice';
import { fetchAssets, uploadAsset } from '../store/assetsSlice';
import { documentsApi, resolveAssetUrl, templatesApi } from '../api/client';
import { getPageDimensions } from '../components/renderer/DocumentPageRenderer';
import EditableCanvasElement from '../components/editor/EditableCanvasElement';
import PropertiesPanel from '../components/editor/PropertiesPanel';
import SwitchTemplateModal from '../components/editor/SwitchTemplateModal';
import PreviewAndExportModal from '../components/editor/PreviewAndExportModal';
import VersionHistoryModal from '../components/editor/VersionHistoryModal';

export default function EditorPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    doc,
    activePageIndex,
    selectedElementId,
    zoom,
    loading,
    error,
    isDirty,
    saveStatus,
    saveError,
    past,
    future,
  } = useSelector((s) => s.editor);
  const { items: templates } = useSelector((s) => s.templates);
  const { items: assets } = useSelector((s) => s.assets);
  const autosaveMs = useSelector((s) => s.settings.data?.autosaveIntervalMs || 2000);

  const [showSwitchModal, setShowSwitchModal] = useState(false);
  const [previewModalMode, setPreviewModalMode] = useState(null); // null | 'preview' | 'export'
  const [showVersionsModal, setShowVersionsModal] = useState(false);
  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState(false);
  const [customTplName, setCustomTplName] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    if (id) {
      dispatch(loadDocumentForEdit(id));
    }
    dispatch(fetchTemplates());
    dispatch(fetchAssets());
  }, [dispatch, id]);

  // Debounced autosave
  useEffect(() => {
    if (!doc || !isDirty || saveStatus === 'saving' || saveStatus === 'conflict') return;
    const timer = setTimeout(() => {
      dispatch(saveEditorDocument({ createVersionSnapshot: false }));
    }, autosaveMs);
    return () => clearTimeout(timer);
  }, [doc, isDirty, saveStatus, autosaveMs, dispatch]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target;
      const isTyping =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        dispatch(saveEditorDocument({ createVersionSnapshot: true, changeSummary: 'Manual save' }));
        return;
      }

      if (isTyping) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        dispatch(undoEdit());
      } else if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        e.preventDefault();
        dispatch(redoEdit());
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        dispatch(copySelectedElement());
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        dispatch(pasteElement());
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElementId) {
        e.preventDefault();
        dispatch(deleteElement(selectedElementId));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatch, selectedElementId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F1F5F9] text-slate-600 text-sm">
        Loading document workspace...
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F1F5F9] p-6 gap-3">
        <div className="text-base font-semibold text-slate-900">
          {error || 'Document could not be loaded.'}
        </div>
        <button type="button" onClick={() => navigate('/documents')} className="btn btn-sm btn-primary">
          Back to My Documents
        </button>
      </div>
    );
  }

  const pages = doc.editableContent?.pages || [];
  const activePage = pages[activePageIndex] || pages[0];
  const selectedElement =
    activePage?.elements?.find((el) => el.id === selectedElementId) || null;
  const pageDims = getPageDimensions(doc.pageConfiguration);
  const gridSnap = doc.layoutStructure?.gridSnapPx || 4;

  const insertTextBox = (isHeading = false) => {
    const isHi = activePage?.language === 'hi';
    dispatch(
      addElement({
        type: 'text',
        semanticRole: isHeading ? 'title' : 'body',
        x: 64,
        y: 120,
        w: 420,
        h: isHeading ? 48 : 96,
        zIndex: (activePage?.elements?.length || 1) + 5,
        text: isHeading ? (isHi ? 'नया शीर्षक' : 'New Heading') : isHi ? 'यहाँ अपना पाठ लिखें...' : 'Double-click to edit text...',
        html: isHeading
          ? `<div style="font-weight:700;">${isHi ? 'नया शीर्षक' : 'New Heading'}</div>`
          : `<p>${isHi ? 'यहाँ अपना पाठ लिखें...' : 'Double-click to edit text...'}</p>`,
        style: {
          fontFamily: isHi ? "'Noto Sans Devanagari', sans-serif" : "'DM Sans', sans-serif",
          fontSize: isHeading ? 22 : 13,
          fontWeight: isHeading ? '700' : '400',
          color: '#1E293B',
          textAlign: 'left',
          lineHeight: 1.5,
          padding: 6,
        },
      })
    );
  };

  const insertShape = (isLine = false) => {
    dispatch(
      addElement({
        type: isLine ? 'divider' : 'shape',
        semanticRole: 'decoration',
        x: 64,
        y: 220,
        w: isLine ? 500 : 180,
        h: isLine ? 2 : 70,
        zIndex: (activePage?.elements?.length || 1) + 2,
        shapeKind: isLine ? 'line' : 'rect',
        style: {
          backgroundColor: isLine ? '#CBD5E1' : '#6E479E',
          borderRadius: isLine ? '0px' : '10px',
          opacity: 1,
        },
      })
    );
  };

  const insertTable = () => {
    dispatch(
      addElement({
        type: 'table',
        semanticRole: 'table',
        x: 64,
        y: 300,
        w: 560,
        h: 130,
        zIndex: (activePage?.elements?.length || 1) + 5,
        rows: [
          ['Column 1', 'Column 2', 'Column 3'],
          ['Item A', 'Details', 'Status'],
          ['Item B', 'Details', 'Status'],
        ],
        style: {
          fontFamily: "'DM Sans', 'Noto Sans Devanagari', sans-serif",
          fontSize: 12,
          color: '#1E293B',
          borderColor: '#CBD5E1',
        },
      })
    );
  };

  const insertStatCards = () => {
    const isHi = activePage?.language === 'hi';
    dispatch(
      addElement({
        type: 'stat-cards',
        semanticRole: 'stat-cards',
        x: 78,
        y: 470,
        w: 638,
        h: 148,
        zIndex: (activePage?.elements?.length || 1) + 5,
        cards: [
          { id: 'sc1', iconKey: 'pie', iconColor: '#C83B54', label: isHi ? 'सेक्टर' : 'Sectors', value: '07' },
          { id: 'sc2', iconKey: 'building', iconColor: '#6D4294', label: isHi ? 'विभाग' : 'Departments', value: '61' },
          { id: 'sc3', iconKey: 'network', iconColor: '#D63E4F', label: isHi ? 'योजनाएं' : 'Schemes', value: '194' },
          { id: 'sc4', iconKey: 'kpi', iconColor: '#13A3A3', label: isHi ? 'संकेतक' : 'Indicators', value: '1240' },
        ],
        style: {
          fontFamily: isHi ? "'Noto Sans Devanagari', sans-serif" : "'DM Sans', sans-serif",
          fontSize: 13,
          color: '#1F2430',
          backgroundGradient: 'linear-gradient(90deg, #8B5BB0 0%, #D96497 55%, #8D5DB2 100%)',
        },
      })
    );
  };

  const insertImageAsset = (src, alt = 'Inserted Asset') => {
    dispatch(
      addElement({
        type: 'image',
        semanticRole: 'image',
        x: 100,
        y: 160,
        w: 160,
        h: 90,
        zIndex: (activePage?.elements?.length || 1) + 6,
        src,
        alt,
        style: { borderRadius: '0px' },
      })
    );
  };

  const handleQuickUploadToCanvas = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const uploaded = await dispatch(uploadAsset({ file, category: 'photo' })).unwrap();
    insertImageAsset(uploaded.dataUrl || uploaded.url, uploaded.originalName);
    e.target.value = '';
  };

  const handleConfirmSwitchTemplate = async ({ targetTemplateId, contentStrategy, saveMode }) => {
    if (isDirty) {
      await dispatch(saveEditorDocument({ createVersionSnapshot: true, changeSummary: 'Pre-template-switch backup' })).unwrap();
    }
    const result = await documentsApi.switchTemplate(doc.id, {
      targetTemplateId,
      contentStrategy,
      saveMode,
    });
    setShowSwitchModal(false);
    if (saveMode === 'new_document') {
      navigate(`/editor/${result.id}`);
    } else {
      dispatch(replaceLoadedDocument(result));
      setToastMsg('Template switched and snapshot saved.');
    }
  };

  const handleSaveAsTemplate = async (e) => {
    e.preventDefault();
    if (!customTplName.trim()) return;
    await templatesApi.create({
      templateName: customTplName.trim(),
      categorySlug: 'administrative',
      documentType: doc.documentType,
      description: `Saved from "${doc.title}"`,
      supportedLanguages: [doc.languageMode],
      layoutStructure: doc.layoutStructure,
      defaultContent: doc.editableContent,
      pageConfiguration: doc.pageConfiguration,
    });
    setShowSaveTemplateModal(false);
    setCustomTplName('');
    setToastMsg('Saved current document layout as a reusable template.');
  };

  return (
    <div className="h-screen flex flex-col bg-[#EDF0F5] text-slate-900 overflow-hidden no-print">
      {/* Top Workspace Toolbar */}
      <header className="bg-white border-b border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0 z-20">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/documents')}
            className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 px-2"
            title="Back to My Documents"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline text-xs">Documents</span>
          </button>

          <input
            type="text"
            className="form-control form-control-sm fw-semibold"
            style={{ width: '240px', maxWidth: '34vw' }}
            value={doc.title}
            onChange={(e) => dispatch(updateDocumentMeta({ title: e.target.value }))}
            aria-label="Document Title"
          />

          <select
            className="form-select form-select-sm text-xs"
            style={{ width: '140px' }}
            value={doc.languageMode}
            onChange={(e) => dispatch(updateDocumentMeta({ languageMode: e.target.value }))}
            title="Document Language Mode (preserves existing content without auto-translating)"
          >
            <option value="bilingual">Hindi + English</option>
            <option value="hi">Hindi (हिन्दी)</option>
            <option value="en">English</option>
          </select>

          <select
            className="form-select form-select-sm text-xs"
            style={{ width: '105px' }}
            value={doc.status}
            onChange={(e) => dispatch(updateDocumentMeta({ status: e.target.value }))}
          >
            <option value="draft">Draft</option>
            <option value="review">Review</option>
            <option value="final">Final</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Undo / Redo */}
          <button
            type="button"
            disabled={past.length === 0}
            onClick={() => dispatch(undoEdit())}
            className="btn btn-sm btn-outline-secondary p-1.5"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 size={14} />
          </button>
          <button
            type="button"
            disabled={future.length === 0}
            onClick={() => dispatch(redoEdit())}
            className="btn btn-sm btn-outline-secondary p-1.5"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 size={14} />
          </button>

          {/* Zoom */}
          <div className="d-inline-flex align-items-center border rounded px-1 bg-slate-50">
            <button
              type="button"
              onClick={() => dispatch(setZoom(zoom - 0.1))}
              className="btn btn-sm border-0 bg-transparent p-1"
              title="Zoom Out"
            >
              <ZoomOut size={13} />
            </button>
            <span className="text-xs font-mono-tabular px-1">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => dispatch(setZoom(zoom + 0.1))}
              className="btn btn-sm border-0 bg-transparent p-1"
              title="Zoom In"
            >
              <ZoomIn size={13} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowSwitchModal(true)}
            className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 text-xs whitespace-nowrap"
          >
            <RefreshCw size={13} />
            <span>Switch Template</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCustomTplName(`${doc.title} Template`);
              setShowSaveTemplateModal(true);
            }}
            className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 text-xs whitespace-nowrap"
            title="Save as Reusable Template"
          >
            <BookmarkPlus size={13} />
            <span className="hidden xl:inline">Save Template</span>
          </button>

          <button
            type="button"
            onClick={() => setShowVersionsModal(true)}
            className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 text-xs whitespace-nowrap"
            title="Version History"
          >
            <History size={13} />
            <span className="hidden xl:inline">Versions</span>
          </button>

          <button
            type="button"
            onClick={() => setPreviewModalMode('preview')}
            className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 text-xs whitespace-nowrap"
          >
            <Eye size={13} />
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={() => setPreviewModalMode('export')}
            className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 text-xs whitespace-nowrap"
          >
            <Download size={13} />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={() =>
              dispatch(saveEditorDocument({ createVersionSnapshot: true, changeSummary: 'Manual save' }))
            }
            className="btn btn-sm text-white d-flex align-items-center gap-1 text-xs whitespace-nowrap"
            style={{ backgroundColor: '#5B3B8C', borderColor: '#5B3B8C' }}
          >
            <Save size={13} />
            <span>Save</span>
          </button>

          <span className="text-xs text-slate-500 px-1 tabular-nums whitespace-nowrap">
            {saveStatus === 'saving'
              ? 'Saving...'
              : saveStatus === 'conflict'
              ? 'Conflict!'
              : saveStatus === 'error'
              ? 'Save error'
              : isDirty
              ? 'Unsaved'
              : `Saved v${doc.version}`}
          </span>
        </div>
      </header>

      {toastMsg && (
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-1.5 text-xs text-emerald-800 flex items-center justify-between">
          <span>{toastMsg}</span>
          <button
            type="button"
            className="bg-transparent border-0 text-emerald-800 font-bold"
            onClick={() => setToastMsg('')}
          >
            ×
          </button>
        </div>
      )}

      {saveStatus === 'conflict' && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2 text-xs text-red-800 flex items-center justify-between">
          <span>{saveError}</span>
          <button
            type="button"
            onClick={() => dispatch(loadDocumentForEdit(doc.id))}
            className="btn btn-sm btn-danger py-0 px-2 text-xs"
          >
            Reload Latest Version
          </button>
        </div>
      )}

      {/* Main 3-Column Editor Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Insert & Pages Rail */}
        <aside className="w-60 bg-white border-r border-slate-200 flex flex-col overflow-y-auto shrink-0">
          {/* Pages */}
          <div className="p-3 border-b border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Document Pages ({pages.length})</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => dispatch(addPage({ language: 'hi' }))}
                  className="btn btn-sm btn-outline-secondary px-1.5 py-0.5 text-[11px]"
                  title="Add Hindi Page"
                >
                  + HI
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(addPage({ language: 'en' }))}
                  className="btn btn-sm btn-outline-secondary px-1.5 py-0.5 text-[11px]"
                  title="Add English Page"
                >
                  + EN
                </button>
              </div>
            </div>

            <div className="space-y-1">
              {pages.map((p, idx) => (
                <div
                  key={p.id || idx}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded text-xs cursor-pointer ${
                    idx === activePageIndex
                      ? 'bg-[#F3EFFA] text-[#5B3B8C] font-semibold'
                      : 'hover:bg-slate-100 text-slate-700'
                  }`}
                  onClick={() => dispatch(setActivePageIndex(idx))}
                >
                  <span className="truncate">
                    {p.label || `Page ${p.pageNumber} (${p.language.toUpperCase()})`}
                  </span>
                  {pages.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        dispatch(removePage(idx));
                      }}
                      className="bg-transparent border-0 p-0.5 text-slate-400 hover:text-red-600"
                      title="Delete page"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Insert Elements */}
          <div className="p-3 border-b border-slate-200 space-y-2">
            <div className="text-xs font-bold text-slate-700">Insert Elements</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => insertTextBox(true)}
                className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1.5 text-xs justify-content-start"
              >
                <Heading1 size={13} />
                <span>Heading</span>
              </button>
              <button
                type="button"
                onClick={() => insertTextBox(false)}
                className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1.5 text-xs justify-content-start"
              >
                <Type size={13} />
                <span>Text Box</span>
              </button>
              <button
                type="button"
                onClick={() => insertShape(false)}
                className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1.5 text-xs justify-content-start"
              >
                <Square size={13} />
                <span>Shape</span>
              </button>
              <button
                type="button"
                onClick={() => insertShape(true)}
                className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1.5 text-xs justify-content-start"
              >
                <Minus size={13} />
                <span>Divider</span>
              </button>
              <button
                type="button"
                onClick={insertTable}
                className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1.5 text-xs justify-content-start"
              >
                <TableIcon size={13} />
                <span>Table</span>
              </button>
              <button
                type="button"
                onClick={insertStatCards}
                className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1.5 text-xs justify-content-start"
              >
                <BarChart3 size={13} />
                <span>Stat Cards</span>
              </button>
            </div>
          </div>

          {/* Assets & Signatures Quick Insert */}
          <div className="p-3 border-b border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Logos, Seals &amp; Assets</span>
              <label className="text-[11px] text-[#5B3B8C] font-semibold cursor-pointer d-inline-flex align-items-center gap-0.5 mb-0">
                <Upload size={11} />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="d-none"
                  onChange={handleQuickUploadToCanvas}
                />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {assets.slice(0, 9).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => insertImageAsset(a.dataUrl || a.url, a.originalName)}
                  className="p-1 bg-slate-50 border border-slate-200 rounded hover:border-[#5B3B8C] h-12 flex items-center justify-center"
                  title={`Insert ${a.originalName}`}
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

          {/* Element Layers */}
          <div className="p-3 space-y-1.5">
            <div className="text-xs font-bold text-slate-700">
              Page Elements ({activePage?.elements?.length || 0})
            </div>
            <div className="space-y-1 max-h-56 overflow-y-auto">
              {[...(activePage?.elements || [])]
                .sort((a, b) => (b.zIndex || 1) - (a.zIndex || 1))
                .map((el) => (
                  <button
                    key={el.id}
                    type="button"
                    onClick={() => dispatch(setSelectedElementId(el.id))}
                    className={`w-full text-left px-2 py-1 rounded text-[11px] border-0 truncate ${
                      el.id === selectedElementId
                        ? 'bg-[#5B3B8C] text-white'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {el.type} · {el.semanticRole || el.id}
                  </button>
                ))}
            </div>
          </div>
        </aside>

        {/* Center Interactive Document Canvas */}
        <div
          className="flex-1 overflow-auto p-6 md:p-10 flex justify-center items-start"
          onPointerDown={() => dispatch(setSelectedElementId(null))}
        >
          <div
            style={{
              width: `${pageDims.w * zoom}px`,
              height: `${pageDims.h * zoom}px`,
              position: 'relative',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: `${pageDims.w}px`,
                height: `${pageDims.h}px`,
                transform: `scale(${zoom})`,
                transformOrigin: 'top left',
                backgroundColor: activePage?.backgroundColor || '#FFFFFF',
                position: 'relative',
                boxShadow: '0 8px 30px rgba(15, 23, 42, 0.14)',
                overflow: 'hidden',
              }}
            >
              {(activePage?.elements || []).map((el) => (
                <EditableCanvasElement
                  key={el.id}
                  element={el}
                  isSelected={el.id === selectedElementId}
                  zoom={zoom}
                  gridSnap={gridSnap}
                  onSelect={(elId) => dispatch(setSelectedElementId(elId))}
                  onUpdate={(elId, patch, recordHistory) =>
                    dispatch(updateElement({ id: elId, patch, recordHistory }))
                  }
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Contextual Properties Panel */}
        <aside className="w-80 bg-white border-l border-slate-200 overflow-y-auto shrink-0">
          <PropertiesPanel
            doc={doc}
            activePage={activePage}
            selectedElement={selectedElement}
            assets={assets}
            onUpdateElement={(elId, patch, recordHistory) =>
              dispatch(updateElement({ id: elId, patch, recordHistory }))
            }
            onDeleteElement={(elId) => dispatch(deleteElement(elId))}
            onDuplicateElement={(elId) => dispatch(duplicateElement(elId))}
            onApplySharedToAllPages={(elId) => {
              dispatch(applySharedDesignToAllPages(elId));
              setToastMsg('Applied design change to both Hindi and English pages.');
            }}
            onUpdatePageConfig={(patch) => dispatch(updatePageConfiguration(patch))}
            onUpdatePageProps={(patch) => dispatch(updatePageProperties(patch))}
          />
        </aside>
      </div>

      {/* Modals */}
      <SwitchTemplateModal
        open={showSwitchModal}
        templates={templates}
        currentTemplateId={doc.templateId}
        hasUnsavedChanges={isDirty}
        onClose={() => setShowSwitchModal(false)}
        onConfirmSwitch={handleConfirmSwitchTemplate}
      />

      <PreviewAndExportModal
        open={Boolean(previewModalMode)}
        doc={doc}
        initialMode={previewModalMode || 'preview'}
        onClose={() => setPreviewModalMode(null)}
      />

      <VersionHistoryModal
        open={showVersionsModal}
        documentId={doc.id}
        onClose={() => setShowVersionsModal(false)}
        onRestoreVersion={(ver) => {
          dispatch(restoreVersionContent(ver));
          setToastMsg(`Restored content from version v${ver.versionNumber}.`);
        }}
      />

      {showSaveTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <form
            onSubmit={handleSaveAsTemplate}
            className="bg-white rounded-xl border border-slate-200 p-5 max-w-md w-full space-y-4"
          >
            <h3 className="text-base font-bold m-0">Save Document as Reusable Template</h3>
            <div>
              <label className="form-label text-xs font-semibold">Template Name</label>
              <input
                type="text"
                className="form-control"
                required
                value={customTplName}
                onChange={(e) => setCustomTplName(e.target.value)}
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSaveTemplateModal(false)}
                className="btn btn-sm btn-outline-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-sm text-white"
                style={{ backgroundColor: '#5B3B8C' }}
              >
                Save Template
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
