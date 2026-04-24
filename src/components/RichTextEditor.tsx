import React from 'react';
import ReactQuill from 'react-quill-new';

interface RichTextEditorProps {
  value: string;
  onChange: (content: string) => void;
  placeholder?: string;
  className?: string;
}

const modules = {
  toolbar: [
    ['bold', 'italic', 'underline'],
    [{ align: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['clean'],
  ],
};

const formats = [
  'header',
  'bold', 'italic', 'underline', 'strike', 'blockquote',
  'list', 'indent',
  'link', 'image', 'align'
];

export const RichTextEditor = React.memo<RichTextEditorProps>(({ 
  value, 
  onChange, 
  placeholder,
  className 
}) => {
  // Use a ref to track the last content we propagated to avoid loops
  const lastContentRef = React.useRef(value);

  // Keep ref in sync with value prop
  React.useEffect(() => {
    lastContentRef.current = value;
  }, [value]);

  const handleChange = (content: string) => {
    // Only trigger onChange if content is truly different to break infinite loops
    // Note: Quill sometimes adds a trailing newline or slightly different HTML tags
    if (content !== lastContentRef.current) {
      lastContentRef.current = content;
      onChange(content);
    }
  };

  return (
    <div className={`rich-text-editor ${className || ''}`}>
      <ReactQuill 
        theme="snow"
        value={value}
        onChange={handleChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
      />
    </div>
  );
});

RichTextEditor.displayName = 'RichTextEditor';
