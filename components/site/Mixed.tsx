import { Fragment } from "react";

/** Wraps runs of Chinese characters so they render with the Chinese font, whatever the page language. */
export default function Mixed({ text }: { text: string }) {
  const parts = text.split(/([\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]+)/);
  return (
    <>
      {parts.map((p, i) =>
        /[\u4e00-\u9fff]/.test(p) ? (
          <span key={i} lang="zh-Hans" className="zh">
            {p}
          </span>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        )
      )}
    </>
  );
}
