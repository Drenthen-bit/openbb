// In-app replacements for window.prompt/confirm, which embedded viewers block
// and which are awkward on touch devices.
import { useEffect, useRef, useState } from "react";

type Req =
  | { kind: "text"; title: string; initial: string; resolve: (v: string | null) => void }
  | { kind: "confirm"; title: string; resolve: (v: boolean) => void };

let push: ((r: Req) => void) | null = null;

export function askText(title: string, initial = ""): Promise<string | null> {
  return new Promise((resolve) => (push ? push({ kind: "text", title, initial, resolve }) : resolve(null)));
}

export function askConfirm(title: string): Promise<boolean> {
  return new Promise((resolve) => (push ? push({ kind: "confirm", title, resolve }) : resolve(false)));
}

export function DialogHost() {
  const [req, setReq] = useState<Req | null>(null);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    push = (r) => {
      setValue(r.kind === "text" ? r.initial : "");
      setReq(r);
    };
    return () => {
      push = null;
    };
  }, []);
  useEffect(() => {
    if (req?.kind === "text") setTimeout(() => inputRef.current?.select(), 0);
  }, [req]);
  if (!req) return null;
  const close = (ok: boolean) => {
    if (req.kind === "text") req.resolve(ok && value.trim() ? value.trim() : null);
    else req.resolve(ok);
    setReq(null);
  };
  return (
    <div className="launcher-backdrop dialog-backdrop" onClick={() => close(false)}>
      <form
        className="dialog"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          close(true);
        }}
        onKeyDown={(e) => e.key === "Escape" && close(false)}
      >
        <div className="dialog-title">{req.title}</div>
        {req.kind === "text" && <input id="dialog-input" ref={inputRef} className="input" value={value} onChange={(e) => setValue(e.target.value)} />}
        <div className="row dialog-actions">
          <button type="button" className="btn" onClick={() => close(false)}>
            Cancel
          </button>
          <button className="btn btn-primary" autoFocus={req.kind === "confirm"}>
            {req.kind === "confirm" ? "Confirm" : "OK"}
          </button>
        </div>
      </form>
    </div>
  );
}
