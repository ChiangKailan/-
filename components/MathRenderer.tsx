import React, { useEffect, useRef } from 'react';

interface MathRendererProps {
  content: string;
}

declare global {
  interface Window {
    MathJax: any;
  }
}

export const MathRenderer: React.FC<MathRendererProps> = ({ content }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current && window.MathJax) {
      // Clear previous content
      containerRef.current.innerHTML = formatContent(content);
      // Trigger MathJax typeset
      window.MathJax.typesetPromise([containerRef.current]).catch((err: any) => console.error('MathJax error:', err));
    }
  }, [content]);

  // Basic formatting to convert markdown code blocks to HTML and handle newlines
  const formatContent = (text: string) => {
    let formatted = text
      .replace(/\n/g, '<br />')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Attempt to preserve code blocks style
    formatted = formatted.replace(/```([\s\S]*?)```/g, '<pre class="bg-black/30 p-2 rounded my-2 text-sm font-mono overflow-x-auto">$1</pre>');
    
    return formatted;
  };

  return <div ref={containerRef} className="leading-relaxed text-gray-200" />;
};