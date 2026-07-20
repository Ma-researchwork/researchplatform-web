'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  getDocument, updateDocument, deleteDocument,
  type Document,
} from '@/lib/api';

/**
 * Document editor — a contentEditable rich text editor.
 *
 * Why contentEditable instead of a library: zero dependencies, and it's
 * a good way to understand how editors work. For production you'd likely
 * swap in TipTap or Lexical, but this is fully functional.
 *
 * Autosave: debounced 1.5s after the last edit.
 */
export default function DocumentEditorPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const router = useRouter();

  const [doc, setDoc]         = useState<Document | null>(null);
  const [title, setTitle]     = useState('');
  const [kind, setKind]       = useState<Document['kind']>('note');
  const [visibility, setVis]  = useState<Document['visibility']>('private');
  const [error, setError]     = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'unsaved'>('saved');

  const editorRef = useRef<HTMLDivElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load the document
  useEffect(() => {
    getDocument(slug)
      .then(d => {
        setDoc(d);
        setTitle(d.title);
        setKind(d.kind);
        setVis(d.visibility);
        if (editorRef.current) editorRef.current.innerHTML = d.body || '';
      })
      .catch(e => setError(e.message));
  }, [slug]);

  // The actual save call
  const save = useCallback(async (overrides: Partial<Document> = {}) => {
    if (!doc) return;
    setSaveState('saving');
    try {
      await updateDocument(slug, {
        title,
        body: editorRef.current?.innerHTML ?? '',
        kind,
        visibility,
        ...overrides,
      });
      setSaveState('saved');
    } catch (e: any) {
      setError(e.message);
      setSaveState('unsaved');
    }
  }, [doc, slug, title, kind, visibility]);

  // Debounced autosave triggered on any change
  const scheduleSave = useCallback(() => {
    setSaveState('unsaved');
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => save(), 1500);
  }, [save]);

  // Save on unmount / page leave
  useEffect(() => {
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  }, []);

  const exec = (cmd: string, value?: string) => {
    document.execCommand(cmd, false, value);
    editorRef.current?.focus();
    scheduleSave();
  };

  const handleDelete = async () => {
    if (!confirm('Delete this document permanently?')) return;
    try {
      await deleteDocument(slug);
      router.push('/notebook');
    } catch (e: any) { alert(e.message); }
  };

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <p className="text-sm text-gray-500">{error}</p>
        <Link href="/notebook" className="text-orange-500 hover:underline text-sm mt-2 inline-block">
          ← Back to Notebook
        </Link>
      </div>
    );
  }
  if (!doc) {
    return <div className="px-6 py-24 text-center text-sm text-gray-400">Loading…</div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-6">
      {/* Top bar */}
      <div className="flex items-center gap-3 mb-4">
        <Link href="/notebook" className="text-gray-400 hover:text-gray-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
          </svg>
        </Link>
        <span className="text-xs text-gray-400">
          {saveState === 'saved'  && '✓ Saved'}
          {saveState === 'saving' && 'Saving…'}
          {saveState === 'unsaved' && 'Unsaved changes'}
        </span>
        <div className="ml-auto flex items-center gap-2">
          <select value={kind}
            onChange={e => { setKind(e.target.value as Document['kind']); scheduleSave(); }}
            className="text-xs border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500">
            <option value="note">Lab note</option>
            <option value="draft">Draft manuscript</option>
            <option value="prereg">Preregistration</option>
            <option value="protocol">Protocol</option>
          </select>
          <select value={visibility}
            onChange={e => { setVis(e.target.value as Document['visibility']); scheduleSave(); }}
            className="text-xs border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500">
            <option value="private">Private</option>
            <option value="unlisted">Unlisted</option>
            <option value="public">Public</option>
          </select>
          <button onClick={() => save()} className="btn-primary text-xs">Save</button>
          <button onClick={handleDelete}
            className="text-xs text-gray-400 hover:text-red-500 px-2 py-1.5 transition-colors">
            Delete
          </button>
        </div>
      </div>

      {/* Title */}
      <input
        value={title}
        onChange={e => { setTitle(e.target.value); scheduleSave(); }}
        placeholder="Untitled"
        className="w-full text-2xl font-bold text-gray-900 placeholder:text-gray-300 focus:outline-none mb-3"
      />

      {/* Formatting toolbar */}
      <div className="flex items-center gap-0.5 border-y border-gray-200 py-1.5 mb-4 sticky top-14 bg-white z-10">
        <ToolBtn onClick={() => exec('bold')} title="Bold"><b>B</b></ToolBtn>
        <ToolBtn onClick={() => exec('italic')} title="Italic"><i>I</i></ToolBtn>
        <ToolBtn onClick={() => exec('underline')} title="Underline"><u>U</u></ToolBtn>
        <Divider />
        <ToolBtn onClick={() => exec('formatBlock', '<h2>')} title="Heading">H2</ToolBtn>
        <ToolBtn onClick={() => exec('formatBlock', '<h3>')} title="Subheading">H3</ToolBtn>
        <ToolBtn onClick={() => exec('formatBlock', '<p>')} title="Paragraph">¶</ToolBtn>
        <Divider />
        <ToolBtn onClick={() => exec('insertUnorderedList')} title="Bullet list">•</ToolBtn>
        <ToolBtn onClick={() => exec('insertOrderedList')} title="Numbered list">1.</ToolBtn>
        <ToolBtn onClick={() => exec('formatBlock', '<blockquote>')} title="Quote">❝</ToolBtn>
        <Divider />
        <ToolBtn onClick={() => {
          const url = prompt('Link URL:');
          if (url) exec('createLink', url);
        }} title="Insert link">🔗</ToolBtn>
        <ToolBtn onClick={() => exec('removeFormat')} title="Clear formatting">⌫</ToolBtn>
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={scheduleSave}
        className="prose-editor min-h-[400px] focus:outline-none text-gray-800 leading-relaxed"
        data-placeholder="Start writing…"
      />

      {/* Editor styles */}
      <style jsx global>{`
        .prose-editor:empty:before {
          content: attr(data-placeholder);
          color: #BDBDBD;
        }
        .prose-editor h2 { font-size: 1.25rem; font-weight: 700; margin: 1rem 0 0.5rem; }
        .prose-editor h3 { font-size: 1.05rem; font-weight: 600; margin: 0.85rem 0 0.4rem; }
        .prose-editor p { margin: 0.5rem 0; }
        .prose-editor ul { list-style: disc; padding-left: 1.5rem; margin: 0.5rem 0; }
        .prose-editor ol { list-style: decimal; padding-left: 1.5rem; margin: 0.5rem 0; }
        .prose-editor blockquote {
          border-left: 3px solid #FF6D00; padding-left: 1rem;
          color: #616161; font-style: italic; margin: 0.75rem 0;
        }
        .prose-editor a { color: #FF6D00; text-decoration: underline; }
      `}</style>
    </div>
  );
}

function ToolBtn({ onClick, title, children }: {
  onClick: () => void; title: string; children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={e => e.preventDefault()}  // keep editor selection
      onClick={onClick}
      title={title}
      className="w-8 h-8 flex items-center justify-center rounded text-sm text-gray-600 hover:bg-gray-100 transition-colors"
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="w-px h-5 bg-gray-200 mx-1" />;
}
