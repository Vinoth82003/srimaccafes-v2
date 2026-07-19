'use client';

import Markdown from 'react-markdown';

interface MarkdownContentProps {
  content: string;
  className?: string;
}

export function MarkdownContent({ content, className = 'prose prose-stone max-w-none' }: MarkdownContentProps) {
  return (
    <div className={className}>
      <Markdown>{content}</Markdown>
    </div>
  );
}
