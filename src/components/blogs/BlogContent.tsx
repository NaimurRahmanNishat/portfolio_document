// src/components/blogs/BlogContent.tsx
type Block =
  | { t: "h2" | "h3" | "p" | "code"; text: string }
  | { t: "ul"; items: string[] };

function parse(src: string): Block[] {
  const out: Block[] = [];
  let para: string[] = [];
  let list: string[] = [];
  let code: string[] | null = null;

  const flushP = () => {
    if (para.length) out.push({ t: "p", text: para.join(" ") });
    para = [];
  };
  const flushL = () => {
    if (list.length) out.push({ t: "ul", items: list });
    list = [];
  };

  for (const line of src.replace(/\r/g, "").split("\n")) {
    if (line.trim().startsWith("```")) {
      if (code) {
        out.push({ t: "code", text: code.join("\n") });
        code = null;
      } else {
        flushP();
        flushL();
        code = [];
      }
      continue;
    }
    if (code) {
      code.push(line);
      continue;
    }
    if (!line.trim()) {
      flushP();
      flushL();
      continue;
    }
    const h = /^(#{2,3})\s+(.*)$/.exec(line);
    if (h) {
      flushP();
      flushL();
      out.push({ t: h[1].length === 2 ? "h2" : "h3", text: h[2] });
      continue;
    }
    const li = /^[-*]\s+(.*)$/.exec(line);
    if (li) {
      flushP();
      list.push(li[1]);
      continue;
    }
    flushL();
    para.push(line.trim());
  }
  flushP();
  flushL();
  if (code) out.push({ t: "code", text: (code as string[]).join("\n") });
  return out;
}

export default function BlogContent({ content }: { content: string }) {
  return (
    <div className="space-y-5 text-slate-300">
      {parse(content).map((b, i) => {
        switch (b.t) {
          case "h2":
            return <h2 key={i} className="pt-4 text-2xl font-semibold text-white">{b.text}</h2>;
          case "h3":
            return <h3 key={i} className="pt-2 text-xl font-semibold text-white">{b.text}</h3>;
          case "ul":
            return (
              <ul key={i} className="list-disc space-y-1.5 pl-6">
                {b.items.map((it, j) => <li key={j}>{it}</li>)}
              </ul>
            );
          case "code":
            return (
              <pre key={i} className="overflow-x-auto rounded-xl border border-white/10 bg-[#070b14] p-4 font-mono text-xs text-slate-200">
                <code>{b.text}</code>
              </pre>
            );
          default:
            return <p key={i} className="leading-relaxed">{b.text}</p>;
        }
      })}
    </div>
  );
}
