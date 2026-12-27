"use client";
import { useState, useRef, type ComponentPropsWithoutRef } from "react";
import type { ExtraProps } from "react-markdown";

export default function CopyablePre({ children, ...props }: ComponentPropsWithoutRef<"pre"> & ExtraProps) {
  delete props.node;
  const [copied, setCopied] = useState(false);
  const preRef = useRef<HTMLPreElement>(null);

  const handleCopy = () => {
    if (preRef.current) {
      const text = preRef.current.textContent || "";
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="relative group">
      <div className="absolute right-2 top-2 flex flex-row-reverse items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
        <button
          onClick={handleCopy}
          className="peer p-2 rounded-md bg-neutral-700 hover:bg-neutral-600 text-white transition-colors shadow-sm"
          aria-label="Copy code"
        >
          {copied ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
            </svg>
          )}
        </button>

        <span
          className={`px-2 py-1 bg-neutral-800 text-white text-xs rounded shadow-sm transition-opacity duration-200 pointer-events-none whitespace-nowrap ${
            copied ? "opacity-100" : "opacity-0 peer-hover:opacity-100"
          }`}
        >
          {copied ? "Copied!" : "Copy to clipboard"}
        </span>
      </div>
      <pre ref={preRef} {...props}>
        {children}
      </pre>
    </div>
  );
}
