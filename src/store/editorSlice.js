import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { documentsApi } from '../api/client';

export const loadDocumentForEdit = createAsyncThunk('editor/loadDocument', async (id) => {
  return await documentsApi.get(id);
});

export const saveEditorDocument = createAsyncThunk(
  'editor/saveDocument',
  async ({ createVersionSnapshot = false, changeSummary = '' } = {}, { getState, rejectWithValue }) => {
    const { doc } = getState().editor;
    if (!doc) return rejectWithValue('No active document');
    try {
      return await documentsApi.update(doc.id, {
        title: doc.title,
        templateId: doc.templateId,
        documentType: doc.documentType,
        languageMode: doc.languageMode,
        status: doc.status,
        editableContent: doc.editableContent,
        layoutStructure: doc.layoutStructure,
        pageConfiguration: doc.pageConfiguration,
        version: doc.version,
        createVersionSnapshot,
        changeSummary,
      });
    } catch (err) {
      const status = err?.response?.status;
      const msg = err?.response?.data?.error || err.message || 'Save failed';
      return rejectWithValue({ status, message: msg });
    }
  }
);

function cloneSnapshot(doc) {
  return JSON.parse(
    JSON.stringify({
      title: doc.title,
      languageMode: doc.languageMode,
      status: doc.status,
      editableContent: doc.editableContent,
      layoutStructure: doc.layoutStructure,
      pageConfiguration: doc.pageConfiguration,
    })
  );
}

function pushUndoSnapshot(state) {
  if (!state.doc) return;
  state.past.push(cloneSnapshot(state.doc));
  if (state.past.length > 60) {
    state.past.shift();
  }
  state.future = [];
  state.isDirty = true;
}

const editorSlice = createSlice({
  name: 'editor',
  initialState: {
    doc: null,
    activePageIndex: 0,
    selectedElementId: null,
    clipboardElement: null,
    zoom: 0.85,
    loading: false,
    error: null,
    isDirty: false,
    saveStatus: 'idle', // 'idle' | 'saving' | 'saved' | 'error' | 'conflict'
    saveError: null,
    lastSavedAt: null,
    past: [],
    future: [],
  },
  reducers: {
    setActivePageIndex: (state, action) => {
      state.activePageIndex = action.payload;
      state.selectedElementId = null;
    },
    setSelectedElementId: (state, action) => {
      state.selectedElementId = action.payload;
    },
    setZoom: (state, action) => {
      state.zoom = Math.max(0.4, Math.min(1.5, action.payload));
    },
    updateDocumentMeta: (state, action) => {
      if (!state.doc) return;
      pushUndoSnapshot(state);
      Object.assign(state.doc, action.payload);
    },
    updatePageConfiguration: (state, action) => {
      if (!state.doc) return;
      pushUndoSnapshot(state);
      state.doc.pageConfiguration = { ...state.doc.pageConfiguration, ...action.payload };
    },
    updatePageProperties: (state, action) => {
      if (!state.doc) return;
      const page = state.doc.editableContent?.pages?.[state.activePageIndex];
      if (!page) return;
      pushUndoSnapshot(state);
      Object.assign(page, action.payload);
    },
    addPage: (state, action) => {
      if (!state.doc) return;
      pushUndoSnapshot(state);
      const pages = state.doc.editableContent.pages;
      const lang = action.payload?.language || (state.doc.languageMode === 'hi' ? 'hi' : 'en');
      const nextNum = pages.length + 1;
      pages.push({
        id: `page-${Date.now()}`,
        pageNumber: nextNum,
        language: lang,
        label: `Page ${nextNum} · ${lang === 'hi' ? 'Hindi (हिन्दी)' : 'English'}`,
        backgroundColor: '#FFFFFF',
        elements: [],
      });
      state.activePageIndex = pages.length - 1;
      state.selectedElementId = null;
    },
    removePage: (state, action) => {
      if (!state.doc) return;
      const pages = state.doc.editableContent.pages;
      if (pages.length <= 1) return;
      pushUndoSnapshot(state);
      const idx = action.payload;
      pages.splice(idx, 1);
      pages.forEach((p, i) => {
        p.pageNumber = i + 1;
      });
      state.activePageIndex = Math.max(0, Math.min(state.activePageIndex, pages.length - 1));
      state.selectedElementId = null;
    },
    addElement: (state, action) => {
      if (!state.doc) return;
      const page = state.doc.editableContent?.pages?.[state.activePageIndex];
      if (!page) return;
      pushUndoSnapshot(state);
      const newEl = {
        ...action.payload,
        id: action.payload.id || `el-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      };
      page.elements.push(newEl);
      state.selectedElementId = newEl.id;
    },
    updateElement: (state, action) => {
      if (!state.doc) return;
      const { id, patch, recordHistory = true } = action.payload;
      const page = state.doc.editableContent?.pages?.[state.activePageIndex];
      if (!page) return;
      const idx = page.elements.findIndex((e) => e.id === id);
      if (idx === -1) return;
      if (recordHistory) pushUndoSnapshot(state);
      else state.isDirty = true;

      const current = page.elements[idx];
      page.elements[idx] = {
        ...current,
        ...patch,
        style: patch.style ? { ...current.style, ...patch.style } : current.style,
      };
    },
    applySharedDesignToAllPages: (state, action) => {
      if (!state.doc) return;
      const sourceElementId = action.payload;
      const activePage = state.doc.editableContent?.pages?.[state.activePageIndex];
      if (!activePage) return;
      const sourceEl = activePage.elements.find((e) => e.id === sourceElementId);
      if (!sourceEl || !sourceEl.sharedGroupKey) return;

      pushUndoSnapshot(state);
      const groupKey = sourceEl.sharedGroupKey;
      for (const p of state.doc.editableContent.pages) {
        if (p.id === activePage.id) continue;
        for (let i = 0; i < p.elements.length; i++) {
          if (p.elements[i].sharedGroupKey === groupKey) {
            const target = p.elements[i];
            p.elements[i] = {
              ...target,
              x: sourceEl.x,
              y: sourceEl.y,
              w: sourceEl.w,
              h: sourceEl.h,
              src: sourceEl.src ?? target.src,
              style: { ...target.style, ...sourceEl.style },
              // Keep card values synchronized while preserving localized labels if lengths match
              cards:
                sourceEl.cards && target.cards
                  ? target.cards.map((c, cIdx) => ({
                      ...c,
                      iconKey: sourceEl.cards[cIdx]?.iconKey || c.iconKey,
                      iconColor: sourceEl.cards[cIdx]?.iconColor || c.iconColor,
                      value: sourceEl.cards[cIdx]?.value ?? c.value,
                    }))
                  : target.cards,
            };
          }
        }
      }
    },
    deleteElement: (state, action) => {
      if (!state.doc) return;
      const page = state.doc.editableContent?.pages?.[state.activePageIndex];
      if (!page) return;
      pushUndoSnapshot(state);
      page.elements = page.elements.filter((e) => e.id !== action.payload);
      if (state.selectedElementId === action.payload) {
        state.selectedElementId = null;
      }
    },
    duplicateElement: (state, action) => {
      if (!state.doc) return;
      const page = state.doc.editableContent?.pages?.[state.activePageIndex];
      if (!page) return;
      const source = page.elements.find((e) => e.id === action.payload);
      if (!source) return;
      pushUndoSnapshot(state);
      const clone = JSON.parse(JSON.stringify(source));
      clone.id = `el-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      clone.x = Math.min(720, (clone.x || 0) + 20);
      clone.y = Math.min(1040, (clone.y || 0) + 20);
      clone.zIndex = (clone.zIndex || 1) + 1;
      delete clone.sharedGroupKey;
      page.elements.push(clone);
      state.selectedElementId = clone.id;
    },
    copySelectedElement: (state) => {
      if (!state.doc || !state.selectedElementId) return;
      const page = state.doc.editableContent?.pages?.[state.activePageIndex];
      const source = page?.elements?.find((e) => e.id === state.selectedElementId);
      if (source) {
        state.clipboardElement = JSON.parse(JSON.stringify(source));
      }
    },
    pasteElement: (state) => {
      if (!state.doc || !state.clipboardElement) return;
      const page = state.doc.editableContent?.pages?.[state.activePageIndex];
      if (!page) return;
      pushUndoSnapshot(state);
      const clone = JSON.parse(JSON.stringify(state.clipboardElement));
      clone.id = `el-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      clone.x = Math.min(720, (clone.x || 0) + 24);
      clone.y = Math.min(1040, (clone.y || 0) + 24);
      delete clone.sharedGroupKey;
      page.elements.push(clone);
      state.selectedElementId = clone.id;
    },
    undoEdit: (state) => {
      if (!state.doc || state.past.length === 0) return;
      state.future.push(cloneSnapshot(state.doc));
      const prev = state.past.pop();
      Object.assign(state.doc, prev);
      state.isDirty = true;
    },
    redoEdit: (state) => {
      if (!state.doc || state.future.length === 0) return;
      state.past.push(cloneSnapshot(state.doc));
      const next = state.future.pop();
      Object.assign(state.doc, next);
      state.isDirty = true;
    },
    restoreVersionContent: (state, action) => {
      if (!state.doc) return;
      pushUndoSnapshot(state);
      const ver = action.payload;
      state.doc.title = ver.title;
      state.doc.languageMode = ver.languageMode;
      state.doc.editableContent = JSON.parse(JSON.stringify(ver.editableContent));
      state.doc.layoutStructure = JSON.parse(JSON.stringify(ver.layoutStructure));
      state.doc.pageConfiguration = JSON.parse(JSON.stringify(ver.pageConfiguration));
      state.activePageIndex = 0;
      state.selectedElementId = null;
    },
    replaceLoadedDocument: (state, action) => {
      state.doc = action.payload;
      state.activePageIndex = 0;
      state.selectedElementId = null;
      state.isDirty = false;
      state.past = [];
      state.future = [];
      state.saveStatus = 'saved';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadDocumentForEdit.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadDocumentForEdit.fulfilled, (state, action) => {
        state.loading = false;
        state.doc = action.payload;
        state.activePageIndex = 0;
        state.selectedElementId = null;
        state.isDirty = false;
        state.saveStatus = 'saved';
        state.saveError = null;
        state.lastSavedAt = action.payload.updatedAt;
        state.past = [];
        state.future = [];
      })
      .addCase(loadDocumentForEdit.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to load document';
      })
      .addCase(saveEditorDocument.pending, (state) => {
        state.saveStatus = 'saving';
        state.saveError = null;
      })
      .addCase(saveEditorDocument.fulfilled, (state, action) => {
        state.saveStatus = 'saved';
        state.isDirty = false;
        state.lastSavedAt = action.payload.updatedAt;
        if (state.doc) {
          state.doc.version = action.payload.version;
          state.doc.updatedAt = action.payload.updatedAt;
        }
      })
      .addCase(saveEditorDocument.rejected, (state, action) => {
        const payload = action.payload;
        state.saveStatus = payload?.status === 409 ? 'conflict' : 'error';
        state.saveError = payload?.message || 'Save failed';
      });
  },
});

export const {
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
} = editorSlice.actions;

export default editorSlice.reducer;
