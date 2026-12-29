import React from "react";
import clsx from "clsx";
import { renderLexicalNode, type LexicalNode } from "./lexicalRenderer";

export function extractBlogPlainText(content: string | null | undefined, maxLength = 120) {
  if (!content) return "";
  try {
    const trimmed = content.trim();
    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
      const parsed = JSON.parse(trimmed);
      const texts: string[] = [];
      const extractText = (nodes?: LexicalNode[]): void => {
        if (!nodes) return;
        for (const n of nodes) {
          if (n.text) texts.push(n.text);
          if (n.children) extractText(n.children);
        }
      };
      if (parsed.root && parsed.root.children) {
        extractText(parsed.root.children);
      }
      const plain = texts.join(" ").replace(/\s+/g, " ").trim();
      return plain.length > maxLength ? plain.substring(0, maxLength) + "..." : plain;
    }
  } catch (e) {
    // ignore
  }
  // Remove basic HTML tags if any
  const stripped = content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return stripped.length > maxLength ? stripped.substring(0, maxLength) + "..." : stripped;
}

export function BlogContentRenderer({ content, className }: { content?: string | null; className?: string }) {
  if (!content) return null;

  // Try parsing Lexical JSON format first
  try {
    const trimmed = content.trim();
    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
      const parsed = JSON.parse(trimmed);
      if (parsed.root && Array.isArray(parsed.root.children)) {
        return (
          <div className={clsx("space-y-3 font-sans text-gray-700 dark:text-gray-200", className)}>
            {parsed.root.children.map((child: LexicalNode, index: number) => renderLexicalNode(child, index))}
          </div>
        );
      }
    }
  } catch (e) {
    // Fall back to HTML rendering
  }

  // Fallback for rich HTML
  return (
    <div
      className={clsx(
        "prose dark:prose-invert max-w-none text-sm sm:text-base leading-relaxed space-y-3 text-gray-700 dark:text-gray-200",
        className
      )}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}
