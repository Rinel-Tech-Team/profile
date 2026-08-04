"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { ResizableImage } from "./resizable-image-extension";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { TextStyle, FontSize } from "@tiptap/extension-text-style";
import { useCallback, useRef, useState } from "react";
import { Bold, Italic, Strikethrough, Code, Heading1, Heading2, Heading3, List, ListOrdered, Quote, Minus, Link as LinkIcon, ImageIcon, Undo, Redo, Unlink, Type } from "lucide-react";
import { uploadBlogImage } from "@/core/actions/blog";
import { toast } from "sonner";

type Props = {
  content: string;
  onChange: (content: string) => void;
};

export default function TiptapEditor({ content, onChange }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      FontSize,
      ResizableImage.configure({
        inline: true,
        allowBase64: true,
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          class: "text-brand-500 underline hover:text-brand-600 cursor-pointer",
        },
      }),
      Placeholder.configure({
        placeholder: "Tulis isi artikelmu di sini...",
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[300px] max-w-none p-4 text-[12px] leading-relaxed",
      },
    },
  });

  const addImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const toastId = toast.loading("Mengunggah gambar...");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await uploadBlogImage(formData);
      if (res.error) {
        toast.error(res.error, { id: toastId });
      } else if (res.url) {
        editor?.chain().focus().setImage({ src: res.url }).run();
        toast.success("Gambar berhasil diunggah.", { id: toastId });
      }
    } catch (err) {
      toast.error("Gagal mengunggah gambar.", { id: toastId });
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const setLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("URL", previousUrl);

    if (url === null) return;

    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    if (editor.state.selection.empty) {
      editor.chain().focus().insertContent(`<a href="${url}">${url}</a>`).run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
  }, [editor]);

  if (!editor) {
    return null;
  }

  const MenuButton = ({ onClick, isActive = false, disabled = false, children, title }: any) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-1.5 rounded flex items-center justify-center transition-colors
        ${isActive ? "bg-brand-100 text-brand-600" : "text-gray-600 hover:bg-gray-100"}
        ${disabled ? "opacity-50 cursor-not-allowed" : ""}
      `}
    >
      {children}
    </button>
  );

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white text-gray-900">
      <div className="border-b border-gray-200 bg-gray-50 flex flex-wrap gap-1 p-2 items-center">
        {/* Font Size Picker */}
        <select
          className="p-1 text-sm bg-white border border-gray-300 rounded focus:outline-none focus:border-brand-400 mr-2"
          onChange={(e) => {
            if (e.target.value === "default") {
              editor.chain().focus().unsetFontSize().run();
            } else {
              editor.chain().focus().setFontSize(`${e.target.value}px`).run();
            }
          }}
          title="Ukuran Font"
        >
          <option value="default">Default (12px)</option>
          <option value="10">10px</option>
          <option value="14">14px</option>
          <option value="16">16px</option>
          <option value="18">18px</option>
          <option value="20">20px</option>
          <option value="24">24px</option>
          <option value="30">30px</option>
        </select>
        <div className="w-px h-5 bg-gray-300 mx-1"></div>
        <MenuButton onClick={() => editor.chain().focus().toggleBold().run()} disabled={!editor.can().chain().focus().toggleBold().run()} isActive={editor.isActive("bold")} title="Bold">
          <Bold size={16} />
        </MenuButton>
        <MenuButton onClick={() => editor.chain().focus().toggleItalic().run()} disabled={!editor.can().chain().focus().toggleItalic().run()} isActive={editor.isActive("italic")} title="Italic">
          <Italic size={16} />
        </MenuButton>
        <MenuButton onClick={() => editor.chain().focus().toggleStrike().run()} disabled={!editor.can().chain().focus().toggleStrike().run()} isActive={editor.isActive("strike")} title="Strike">
          <Strikethrough size={16} />
        </MenuButton>
        <MenuButton onClick={() => editor.chain().focus().toggleCode().run()} disabled={!editor.can().chain().focus().toggleCode().run()} isActive={editor.isActive("code")} title="Code">
          <Code size={16} />
        </MenuButton>

        <div className="w-px h-5 bg-gray-300 mx-1"></div>

        <MenuButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} isActive={editor.isActive("heading", { level: 1 })} title="Heading 1">
          <Heading1 size={16} />
        </MenuButton>
        <MenuButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} isActive={editor.isActive("heading", { level: 2 })} title="Heading 2">
          <Heading2 size={16} />
        </MenuButton>
        <MenuButton onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} isActive={editor.isActive("heading", { level: 3 })} title="Heading 3">
          <Heading3 size={16} />
        </MenuButton>

        <div className="w-px h-5 bg-gray-300 mx-1"></div>

        <MenuButton onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive("bulletList")} title="Bullet List">
          <List size={16} />
        </MenuButton>
        <MenuButton onClick={() => editor.chain().focus().toggleOrderedList().run()} isActive={editor.isActive("orderedList")} title="Ordered List">
          <ListOrdered size={16} />
        </MenuButton>
        <MenuButton onClick={() => editor.chain().focus().toggleBlockquote().run()} isActive={editor.isActive("blockquote")} title="Quote">
          <Quote size={16} />
        </MenuButton>
        <MenuButton onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Horizontal Rule">
          <Minus size={16} />
        </MenuButton>

        <div className="w-px h-5 bg-gray-300 mx-1"></div>

        <MenuButton onClick={setLink} isActive={editor.isActive("link")} title="Link">
          <LinkIcon size={16} />
        </MenuButton>
        <MenuButton onClick={() => editor.chain().focus().unsetLink().run()} disabled={!editor.isActive("link")} title="Unlink">
          <Unlink size={16} />
        </MenuButton>

        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={addImage} />
        <MenuButton onClick={() => fileInputRef.current?.click()} title="Insert Image">
          <ImageIcon size={16} />
        </MenuButton>

        <div className="w-px h-5 bg-gray-300 mx-1"></div>

        <MenuButton onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().chain().focus().undo().run()} title="Undo">
          <Undo size={16} />
        </MenuButton>
        <MenuButton onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().chain().focus().redo().run()} title="Redo">
          <Redo size={16} />
        </MenuButton>
      </div>

      <EditorContent editor={editor} className="min-h-[300px] cursor-text" onClick={() => editor.commands.focus()} />
    </div>
  );
}
