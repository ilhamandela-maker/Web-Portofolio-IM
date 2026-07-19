import { useEffect, useRef, useState } from "react";
import { Bold, Italic, List, RefreshCw } from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  minHeightClass?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Tulis deskripsi di sini...",
  minHeightClass = "min-h-[100px]"
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  // Initialize content on mount
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || "";
    }
  }, []);

  // Update content from props only if it differs from current innerHTML
  useEffect(() => {
    if (editorRef.current && value !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const execCommand = (command: string, arg: string = "") => {
    document.execCommand(command, false, arg);
    handleInput();
    // Keep focus
    if (editorRef.current) {
      editorRef.current.focus();
    }
  };

  return (
    <div className={`border border-gray-300 rounded-md bg-white shadow-sm overflow-hidden transition-all duration-200 ${
      isFocused 
        ? "border-corporate-400 ring-2 ring-corporate-50" 
        : "hover:border-gray-400"
    }`}>
      {/* Toolbar */}
      <div className="flex items-center space-x-1 p-2 bg-slate-100/80 border-b border-slate-200 flex-wrap gap-y-1">
        <button
          type="button"
          onClick={() => execCommand("bold")}
          className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-700 hover:text-slate-900 font-bold transition-colors cursor-pointer"
          title="Tebal (Bold)"
        >
          <Bold className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => execCommand("italic")}
          className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-700 hover:text-slate-900 italic transition-colors cursor-pointer"
          title="Miring (Italic)"
        >
          <Italic className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => execCommand("insertUnorderedList")}
          className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
          title="Daftar Poin (Bullet List)"
        >
          <List className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => execCommand("removeFormat")}
          className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
          title="Hapus Format"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Editor Canvas */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        onFocus={() => setIsFocused(true)}
        onBlur={() => {
          setIsFocused(false);
          handleInput();
        }}
        className={`w-full p-3 text-sm text-slate-800 focus:outline-none overflow-y-auto bg-transparent ${minHeightClass} prose prose-sm max-w-none prose-slate`}
        style={{ outline: "none" }}
        data-placeholder={placeholder}
      />
      
      {/* Custom styling for editor and list bullets */}
      <style>{`
        [contenteditable] {
          outline: none;
        }
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #94a3b8;
          font-style: italic;
        }
        [contenteditable] ul {
          list-style-type: disc !important;
          padding-left: 1.5rem !important;
          margin: 0.5rem 0 !important;
        }
        [contenteditable] ol {
          list-style-type: decimal !important;
          padding-left: 1.5rem !important;
          margin: 0.5rem 0 !important;
        }
      `}</style>
    </div>
  );
}
