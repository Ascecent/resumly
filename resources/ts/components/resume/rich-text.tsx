import { Box, IconButton, Tooltip } from '@mui/material';
import Link from '@tiptap/extension-link';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, Link2, List, ListOrdered, Unlink } from 'lucide-react';
import { useEffect } from 'react';

interface RichTextProps {
    value: string;
    onChange: (html: string) => void;
    placeholder?: string;
}

export const RichText = ({ value, onChange, placeholder }: RichTextProps) => {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({ heading: false }),
            Link.configure({ openOnClick: false }),
        ],
        content: value,
        immediatelyRender: false,
        onUpdate: ({ editor: current }) => {
            onChange(current.getHTML());
        },
    });

    useEffect(() => {
        if (!editor) {
            return;
        }

        if (value !== editor.getHTML()) {
            editor.commands.setContent(value || '', { emitUpdate: false });
        }
    }, [editor, value]);

    const handleBold = () => {
        editor?.chain().focus().toggleBold().run();
    };

    const handleItalic = () => {
        editor?.chain().focus().toggleItalic().run();
    };

    const handleBullets = () => {
        editor?.chain().focus().toggleBulletList().run();
    };

    const handleOrdered = () => {
        editor?.chain().focus().toggleOrderedList().run();
    };

    const handleLink = () => {
        const previous = editor?.getAttributes('link').href as
            | string
            | undefined;
        const next = window.prompt('Enter link URL', previous ?? 'https://');

        if (next === null) {
            return;
        }

        if (next.trim() === '') {
            editor?.chain().focus().unsetLink().run();

            return;
        }

        editor?.chain().focus().setLink({ href: next.trim() }).run();
    };

    const handleUnlink = () => {
        editor?.chain().focus().unsetLink().run();
    };

    const isBold = editor?.isActive('bold') ?? false;
    const isItalic = editor?.isActive('italic') ?? false;
    const isBulletList = editor?.isActive('bulletList') ?? false;
    const isOrderedList = editor?.isActive('orderedList') ?? false;
    const isLink = editor?.isActive('link') ?? false;

    const toolClass = (active: boolean) =>
        active
            ? 'rounded-lg! bg-violet-100! p-2! text-violet-700!'
            : 'rounded-lg! p-2! text-neutral-700! hover:bg-neutral-200/70!';

    return (
        <Box className="resume-tiptap overflow-hidden rounded-xl border border-neutral-200/80 bg-[#f4f4f6] transition-colors focus-within:border-neutral-400 focus-within:bg-white">
            <Box className="flex flex-wrap items-center gap-2 border-b border-neutral-200/80 bg-[#eceef2] px-2 py-2">
                <Tooltip title="Bold">
                    <IconButton
                        size="small"
                        aria-label="Bold"
                        className={toolClass(isBold)}
                        onClick={handleBold}
                    >
                        <Bold size={15} />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Italic">
                    <IconButton
                        size="small"
                        aria-label="Italic"
                        className={toolClass(isItalic)}
                        onClick={handleItalic}
                    >
                        <Italic size={15} />
                    </IconButton>
                </Tooltip>
                <Box className="mx-1 h-4 w-px bg-neutral-300" />
                <Tooltip title="Bullet list">
                    <IconButton
                        size="small"
                        aria-label="Bullet list"
                        className={toolClass(isBulletList)}
                        onClick={handleBullets}
                    >
                        <List size={15} />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Numbered list">
                    <IconButton
                        size="small"
                        aria-label="Numbered list"
                        className={toolClass(isOrderedList)}
                        onClick={handleOrdered}
                    >
                        <ListOrdered size={15} />
                    </IconButton>
                </Tooltip>
                <Box className="mx-1 h-4 w-px bg-neutral-300" />
                <Tooltip title="Add or edit link">
                    <IconButton
                        size="small"
                        aria-label="Link"
                        className={toolClass(isLink)}
                        onClick={handleLink}
                    >
                        <Link2 size={15} />
                    </IconButton>
                </Tooltip>
                {isLink ? (
                    <Tooltip title="Remove link">
                        <IconButton
                            size="small"
                            aria-label="Remove link"
                            className="rounded-lg! p-2! text-neutral-700! hover:bg-neutral-200/70!"
                            onClick={handleUnlink}
                        >
                            <Unlink size={15} />
                        </IconButton>
                    </Tooltip>
                ) : null}
            </Box>
            <Box className="relative px-4 py-4">
                {!value && placeholder ? (
                    <Box className="pointer-events-none absolute top-4 left-4 text-[15px] text-neutral-400">
                        {placeholder}
                    </Box>
                ) : null}
                <EditorContent editor={editor} />
            </Box>
        </Box>
    );
};
