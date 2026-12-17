"use client";
import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import Youtube from "@tiptap/extension-youtube";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder, CharacterCount } from "@tiptap/extensions";
import {
  Bold, Italic, Underline, Strikethrough, Highlighter, Link2, List, ListOrdered, Quote, Code2, Minus, AlignLeft,
  AlignCenter, AlignRight, ImagePlus, Image as ImageIcon, Clapperboard as YoutubeIcon, Table2, Undo2, Redo2, RemoveFormatting,
  Eye, FileCode2, PenLine, Rows3, Columns3, Trash2,
} from "lucide-react";
import { uploadImage } from "./api";

const B = ({ on, title, onClick, children, disabled }) => (
  <button type="button" className={`rte-b ${on ? "on" : ""}`} title={title} aria-label={title} onClick={onClick} disabled={disabled}>{children}</button>
);

/**
 * Rich text editor with three modes:
 *  • Visual  — WYSIWYG (headings, lists, links, images, tables, YouTube…)
 *  • HTML    — edit the raw HTML directly (anything goes; scripts are removed on save)
 *  • Preview — see it with the website's own styles
 */
export default function RichEditor({ value, onChange, placeholder = "Start writing…" }) {
  const [mode, setMode] = useState("visual");
  const [html, setHtml] = useState(value || "");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false, autolink: true, defaultProtocol: "https" } }),
      Image.configure({ inline: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight,
      Youtube.configure({ nocookie: true, width: 800, height: 450 }),
      TableKit.configure({ table: { resizable: false } }),
      Placeholder.configure({ placeholder }),
      CharacterCount,
    ],
    content: value || "",
    onUpdate: ({ editor }) => {
      const h = editor.getHTML();
      setHtml(h);
      onChange(h);
    },
  });

  // When the parent loads a different document, push it into the editor
  useEffect(() => {
    if (!editor) return;
    if ((value || "") !== html) {
      setHtml(value || "");
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, editor]);

  function switchMode(next) {
    if (next === mode) return;
    if (mode === "html" && next === "visual" && editor) editor.commands.setContent(html, { emitUpdate: false });
    setMode(next);
  }

  async function onPickImage(e) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f || !editor) return;
    setBusy(true);
    try {
      const url = await uploadImage(f);
      const alt = window.prompt("Describe the image (alt text, helps SEO):", "") || "";
      editor.chain().focus().setImage({ src: url, alt }).run();
    } catch (ex) {
      alert(ex.message);
    } finally {
      setBusy(false);
    }
  }

  const link = () => {
    const prev = editor.getAttributes("link").href || "";
    const url = window.prompt("Link URL (leave empty to remove):", prev);
    if (url === null) return;
    if (!url) return editor.chain().focus().extendMarkRange("link").unsetLink().run();
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };
  const imageUrl = () => {
    const url = window.prompt("Image URL:");
    if (url) editor.chain().focus().setImage({ src: url, alt: window.prompt("Alt text:", "") || "" }).run();
  };
  const youtube = () => {
    const url = window.prompt("YouTube video URL:");
    if (url) editor.commands.setYoutubeVideo({ src: url });
  };

  const words = editor?.storage.characterCount?.words?.() ?? 0;
  const e = editor;
  const block = !e ? "p" : e.isActive("heading", { level: 2 }) ? "h2" : e.isActive("heading", { level: 3 }) ? "h3" : e.isActive("heading", { level: 4 }) ? "h4" : "p";

  return (
    <div className="rte">
      <div className="rte-bar">
        {mode === "visual" && e ? (
          <>
            <select className="rte-sel" value={block} onChange={(ev) => {
              const v = ev.target.value;
              if (v === "p") e.chain().focus().setParagraph().run();
              else e.chain().focus().toggleHeading({ level: Number(v[1]) }).run();
            }} aria-label="Text style">
              <option value="p">Paragraph</option>
              <option value="h2">Heading 2</option>
              <option value="h3">Heading 3</option>
              <option value="h4">Heading 4</option>
            </select>
            <span className="sep" />
            <B title="Bold" on={e.isActive("bold")} onClick={() => e.chain().focus().toggleBold().run()}><Bold size={16} /></B>
            <B title="Italic" on={e.isActive("italic")} onClick={() => e.chain().focus().toggleItalic().run()}><Italic size={16} /></B>
            <B title="Underline" on={e.isActive("underline")} onClick={() => e.chain().focus().toggleUnderline().run()}><Underline size={16} /></B>
            <B title="Strikethrough" on={e.isActive("strike")} onClick={() => e.chain().focus().toggleStrike().run()}><Strikethrough size={16} /></B>
            <B title="Highlight" on={e.isActive("highlight")} onClick={() => e.chain().focus().toggleHighlight().run()}><Highlighter size={16} /></B>
            <B title="Link" on={e.isActive("link")} onClick={link}><Link2 size={16} /></B>
            <span className="sep" />
            <B title="Bullet list" on={e.isActive("bulletList")} onClick={() => e.chain().focus().toggleBulletList().run()}><List size={16} /></B>
            <B title="Numbered list" on={e.isActive("orderedList")} onClick={() => e.chain().focus().toggleOrderedList().run()}><ListOrdered size={16} /></B>
            <B title="Quote" on={e.isActive("blockquote")} onClick={() => e.chain().focus().toggleBlockquote().run()}><Quote size={16} /></B>
            <B title="Code block" on={e.isActive("codeBlock")} onClick={() => e.chain().focus().toggleCodeBlock().run()}><Code2 size={16} /></B>
            <B title="Divider" onClick={() => e.chain().focus().setHorizontalRule().run()}><Minus size={16} /></B>
            <span className="sep" />
            <B title="Align left" on={e.isActive({ textAlign: "left" })} onClick={() => e.chain().focus().setTextAlign("left").run()}><AlignLeft size={16} /></B>
            <B title="Align centre" on={e.isActive({ textAlign: "center" })} onClick={() => e.chain().focus().setTextAlign("center").run()}><AlignCenter size={16} /></B>
            <B title="Align right" on={e.isActive({ textAlign: "right" })} onClick={() => e.chain().focus().setTextAlign("right").run()}><AlignRight size={16} /></B>
            <span className="sep" />
            <B title={busy ? "Uploading…" : "Upload image"} onClick={() => fileRef.current?.click()} disabled={busy}><ImagePlus size={16} /></B>
            <B title="Image from URL" onClick={imageUrl}><ImageIcon size={16} /></B>
            <B title="YouTube video" onClick={youtube}><YoutubeIcon size={16} /></B>
            <B title="Insert table" onClick={() => e.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><Table2 size={16} /></B>
            {e.isActive("table") ? (
              <>
                <B title="Add row" onClick={() => e.chain().focus().addRowAfter().run()}><Rows3 size={16} /></B>
                <B title="Add column" onClick={() => e.chain().focus().addColumnAfter().run()}><Columns3 size={16} /></B>
                <B title="Delete table" onClick={() => e.chain().focus().deleteTable().run()}><Trash2 size={16} /></B>
              </>
            ) : null}
            <span className="sep" />
            <B title="Clear formatting" onClick={() => e.chain().focus().unsetAllMarks().clearNodes().run()}><RemoveFormatting size={16} /></B>
            <B title="Undo" onClick={() => e.chain().focus().undo().run()} disabled={!e.can().undo()}><Undo2 size={16} /></B>
            <B title="Redo" onClick={() => e.chain().focus().redo().run()} disabled={!e.can().redo()}><Redo2 size={16} /></B>
          </>
        ) : (
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--muted)", padding: "0 6px" }}>
            {mode === "html" ? "Editing raw HTML" : "Preview with website styles"}
          </span>
        )}
        <div className="rte-modes">
          <button type="button" className={mode === "visual" ? "on" : ""} onClick={() => switchMode("visual")}><PenLine size={14} /> Visual</button>
          <button type="button" className={mode === "html" ? "on" : ""} onClick={() => switchMode("html")}><FileCode2 size={14} /> HTML</button>
          <button type="button" className={mode === "preview" ? "on" : ""} onClick={() => switchMode("preview")}><Eye size={14} /> Preview</button>
        </div>
      </div>

      {mode === "html" ? (
        <>
          <div className="rte-warn">Tip: custom HTML (divs, classes, embeds) is kept when you save from this tab. Switching back to Visual may simplify it.</div>
          <textarea className="rte-html" spellCheck={false} value={html} onChange={(ev) => { setHtml(ev.target.value); onChange(ev.target.value); }} />
        </>
      ) : null}
      {mode === "preview" ? <div className="rte-content"><div className="prose" dangerouslySetInnerHTML={{ __html: html }} /></div> : null}
      <div className="rte-content prose" style={{ display: mode === "visual" ? "block" : "none" }}>
        <EditorContent editor={editor} />
      </div>

      <div className="rte-foot">
        <span>{words} words · about {Math.max(1, Math.round(words / 220))} min read</span>
        <span>Tip: select text, then use the toolbar · external links open in a new tab</span>
      </div>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPickImage} />
    </div>
  );
}
