import React from 'react';

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#102C46]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*')) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, url] = linkMatch;
      const safeUrl =
        url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/')
          ? url
          : '#';
      return (
        <a
          key={idx}
          href={safeUrl}
          target={safeUrl.startsWith('http') ? '_blank' : undefined}
          rel={safeUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
          className="text-[#147DB5] underline underline-offset-2 hover:text-[#102C46]"
        >
          {label}
        </a>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export function MarkdownProse({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const elements: React.ReactNode[] = [];
  let listType: 'ul' | 'ol' | null = null;
  let listItems: string[] = [];

  const flushList = (keyPrefix: number) => {
    if (!listType || listItems.length === 0) return;
    const Tag = listType;
    elements.push(
      <Tag key={`list-${keyPrefix}`}>
        {listItems.map((item, idx) => (
          <li key={idx}>{renderInlineFormatting(item)}</li>
        ))}
      </Tag>
    );
    listType = null;
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(index);
      return;
    }

    if (line.startsWith('### ')) {
      flushList(index);
      elements.push(<h3 key={index}>{renderInlineFormatting(line.slice(4))}</h3>);
      return;
    }

    if (line.startsWith('## ')) {
      flushList(index);
      elements.push(<h2 key={index}>{renderInlineFormatting(line.slice(3))}</h2>);
      return;
    }

    if (line.startsWith('> ')) {
      flushList(index);
      elements.push(
        <blockquote key={index}>{renderInlineFormatting(line.slice(2))}</blockquote>
      );
      return;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      if (listType !== 'ol') {
        flushList(index);
        listType = 'ol';
      }
      listItems.push(orderedMatch[1]);
      return;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      if (listType !== 'ul') {
        flushList(index);
        listType = 'ul';
      }
      listItems.push(line.slice(2));
      return;
    }

    flushList(index);
    elements.push(<p key={index}>{renderInlineFormatting(line)}</p>);
  });

  flushList(lines.length + 1);

  return <div className="prose-academic text-[16px] leading-relaxed">{elements}</div>;
}
