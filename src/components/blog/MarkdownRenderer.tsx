import React, { useMemo } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  className = ""
}) => {
  const htmlContent = useMemo(() => {
    try {
      const rawHtml = marked.parse(content || "", {
        breaks: true,
        gfm: true
      }) as string;
      return DOMPurify.sanitize(rawHtml, {
        USE_PROFILES: { html: true }
      });
    } catch (err) {
      console.error("Markdown parsing error:", err);
      return "<p>Error rendering content.</p>";
    }
  }, [content]);

  return (
    <div
      className={`prose prose-neutral dark:prose-invert max-w-none 
        prose-headings:font-display prose-headings:font-bold prose-headings:tracking-tight
        prose-h1:text-2xl sm:prose-h1:text-3xl prose-h2:text-xl sm:prose-h2:text-2xl prose-h3:text-lg
        prose-p:text-muted-foreground prose-p:leading-[1.8] prose-p:text-[15px]
        prose-a:text-primary hover:prose-a:underline
        prose-strong:text-foreground
        prose-code:text-primary prose-code:bg-muted/50 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-mono prose-code:text-[13px]
        prose-pre:bg-secondary/40 prose-pre:border prose-pre:border-border prose-pre:rounded-xl prose-pre:p-4
        prose-li:text-muted-foreground prose-li:text-[15px]
        prose-blockquote:border-l-primary prose-blockquote:text-foreground/90 prose-blockquote:italic
        ${className}`}
      dangerouslySetInnerHTML={{ __html: htmlContent }}
    />
  );
};

export default MarkdownRenderer;
