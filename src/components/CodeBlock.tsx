import { toast } from "sonner";
import { useState } from "react";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import c from "react-syntax-highlighter/dist/esm/languages/prism/c";
import cpp from "react-syntax-highlighter/dist/esm/languages/prism/cpp";
import python from "react-syntax-highlighter/dist/esm/languages/prism/python";
import java from "react-syntax-highlighter/dist/esm/languages/prism/java";
import {
  vscDarkPlus,
  vs,
} from "react-syntax-highlighter/dist/esm/styles/prism";

SyntaxHighlighter.registerLanguage("c", c);
SyntaxHighlighter.registerLanguage("cpp", cpp);
SyntaxHighlighter.registerLanguage("python", python);
SyntaxHighlighter.registerLanguage("java", java);
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  code: string;
  darkMode: boolean;
  language?: string;
}

export const CodeBlock = ({
  code,
  darkMode,
  language = "c",
}: CodeBlockProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success("Code copied to clipboard");
    } catch {
      setCopied(false);
      toast.error("Could not copy code", {description: "Select the code and copy it manually."});
    }
  };

  return (
    <div className="relative overflow-hidden rounded-sm border bg-background">
      <div className="flex items-center justify-end gap-2 border-b bg-muted p-2">
        <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-widest bg-gray-200 dark:bg-gray-800 rounded text-gray-500 dark:text-gray-400">
          {language}
        </div>
        <button
          onClick={handleCopy}
          className="rounded-sm border bg-card p-2 text-foreground hover:text-primary"
          aria-label="Copy code" title="Copy code">
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={darkMode ? vscDarkPlus : vs}
        customStyle={{
          margin: 0,
          padding: "1.5rem",
          fontSize: "0.875rem",
          lineHeight: "1.5",
          backgroundColor: "transparent",
          fontFamily:
            'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
        }}
        showLineNumbers={true}
        lineNumberStyle={{
          minWidth: "2.5em",
          paddingRight: "1em",
          color: darkMode ? "#6b7280" : "#9ca3af",
          textAlign: "right",
        }}
        wrapLines={true}
        wrapLongLines={true}>
        {code}
      </SyntaxHighlighter>
    </div>
  );
};
