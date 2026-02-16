import Markdown from "markdown-to-jsx";
import { PropsWithChildren } from "react";

const H2 = ({ children, ...props }: PropsWithChildren) => (
  <h2 {...props} className="text-lg font-semibold text-black/80">
    {children}
  </h2>
);

const Div = ({ children, ...props }: PropsWithChildren) => (
  <div {...props} className="text-lg font-semibold text-black/80 p-0">
    {children}
  </div>
);

export default function MarkdownRenderer({ children }: { children: string }) {
  return (
    <Markdown
      options={{
        overrides: {
          h2: H2,
          div: Div,
        },
        wrapper: "div",
      }}
    >
      {children}
    </Markdown>
  );
}
