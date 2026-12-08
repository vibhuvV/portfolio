import type { FC, HTMLAttributes, ReactElement } from "react";
import { Children, isValidElement } from "react";
import type { Language } from "prism-react-renderer";
import { Highlight } from "prism-react-renderer";
import { CopyClipboardButton } from "./CopyToClipboard";

const LANGUAGE_ALIASES: Record<string, string> = {
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  console: "bash",
  js: "javascript",
  ts: "typescript",
  py: "python",
  yml: "yaml",
  md: "markdown",
  html: "markup",
  xml: "markup",
  svg: "markup",
  coffee: "coffeescript",
  objc: "objectivec",
  kt: "kotlin",
  kts: "kotlin",
};

const SUPPORTED_LANGUAGES = new Set([
  "markup",
  "mathml",
  "ssml",
  "atom",
  "rss",
  "regex",
  "clike",
  "javascript",
  "actionscript",
  "coffeescript",
  "css",
  "yaml",
  "markdown",
  "graphql",
  "sql",
  "typescript",
  "jsx",
  "tsx",
  "swift",
  "kotlin",
  "c",
  "objectivec",
  "reason",
  "rust",
  "go",
  "cpp",
  "python",
  "json",
  "webmanifest",
  "plaintext",
]);

function getLanguageFromClassName(className: string) {
  const match = className.match(/language-(\w+)/);
  return match ? match[1] : "";
}

function resolveLanguage(lang: string): Language {
  const base = LANGUAGE_ALIASES[lang] ?? lang;
  return SUPPORTED_LANGUAGES.has(base) ? base : "plaintext";
}

const cssTheme = { plain: {}, styles: [] };

export const CodeBlock: FC<HTMLAttributes<HTMLPreElement>> = ({ children }) => {
  const element = Children.toArray(children)[0];
  if (!isValidElement(element)) return <pre>{children}</pre>;

  const codeElement = element as ReactElement<{ className?: string; children?: string }>;
  const code = codeElement.props.children ?? "";
  const rawLang = getLanguageFromClassName(codeElement.props.className ?? "");
  const language = resolveLanguage(rawLang);

  return (
    <Highlight code={code.replace(/\n$/, "")} language={language} theme={cssTheme}>
      {({ className, tokens, getTokenProps }) => (
        <div className="code-block">
          <div className="code-toolbar">
            <span>{rawLang || "Plain text"}</span>
            <CopyClipboardButton content={code} />
          </div>
          <pre className={className} tabIndex={0} aria-label={rawLang ? `${rawLang} code` : "Code example"}>
            <code>
              {tokens.map((line, index) => (
                <span key={index}>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                  {index < tokens.length - 1 ? "\n" : null}
                </span>
              ))}
            </code>
          </pre>
        </div>
      )}
    </Highlight>
  );
};
