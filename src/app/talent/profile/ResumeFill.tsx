"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { fillFromResume, type ResumeFillState } from "../actions";
import type { ResumeSuggestions } from "@/lib/resume-reader";

// "Fill my profile from my resume" (Talent Phase B). Puts AI suggestions into the form and
// highlights them; nothing is saved until the candidate clicks Save.
// A plain button (not a form submit), so React doesn't reset what the person already typed.

const MARK = ["bg-lavender", "ring-2", "ring-violet"];

function mark(el: Element | null) {
  if (!el) return;
  el.classList.add(...MARK);
  const clear = () => el.classList.remove(...MARK);
  el.addEventListener("input", clear, { once: true });
  el.addEventListener("change", clear, { once: true });
}

/** Merges comma lists without duplicates (case-insensitive). */
function mergeList(current: string, add: string[]) {
  const have = current.split(",").map((s) => s.trim()).filter(Boolean);
  const lower = new Set(have.map((s) => s.toLowerCase()));
  return [...have, ...add.filter((a) => !lower.has(a.toLowerCase()))].join(", ");
}

function apply(form: HTMLFormElement, s: ResumeSuggestions): number {
  let filled = 0;
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;
  const setIfEmpty = (name: string, value: string) => {
    const el = field(name);
    if (el && value && !el.value.trim()) { el.value = value; mark(el); filled++; }
  };
  const merge = (name: string, values: string[]) => {
    const el = field(name);
    if (!el || values.length === 0) return;
    const next = mergeList(el.value, values);
    if (next !== el.value) { el.value = next; mark(el); filled++; }
  };
  const check = (name: string, values: string[], max = Infinity) => {
    const boxes = [...form.querySelectorAll<HTMLInputElement>(`input[type=checkbox][name="${name}"]`)];
    let on = boxes.filter((b) => b.checked).length;
    for (const v of values) {
      const box = boxes.find((b) => b.value === v);
      if (box && !box.checked && on < max) {
        box.checked = true; on++; filled++;
        mark(box.closest("label"));
        const details = box.closest("details");
        if (details) details.open = true;
      }
    }
  };
  const yes = (name: string, v: boolean | null) => {
    if (v !== true) return;
    const radios = [...form.querySelectorAll<HTMLInputElement>(`input[type=radio][name="${name}"]`)];
    if (radios.some((r) => r.checked)) return;
    const r = radios.find((x) => x.value === "yes");
    if (r) { r.checked = true; mark(r.closest("label")); filled++; }
  };

  check("roles", s.roles, 5);
  setIfEmpty("headline", s.headline);
  setIfEmpty("city", s.city);
  setIfEmpty("state", s.state);
  setIfEmpty("profile_link", s.link);
  setIfEmpty("years_experience", s.years_experience?.toString() ?? "");
  merge("brands", s.brands);
  check("certifications", s.certifications);
  merge("other_certifications", s.other_certifications);
  yes("has_endorsement", s.has_endorsement);
  yes("has_own_tools", s.has_own_tools);
  merge("skills", s.skills);
  setIfEmpty("summary", s.summary);
  const flag = field("ai_filled");
  if (flag && filled > 0) flag.value = "1";
  return filled;
}

export function ResumeFill({ hasSavedResume }: { hasSavedResume: boolean }) {
  const [state, action, pending] = useActionState<ResumeFillState, FormData>(fillFromResume, { status: "idle" });
  const button = useRef<HTMLButtonElement>(null);
  const [result, setResult] = useState<{ at: number; filled: number } | null>(null);

  useEffect(() => {
    if (state.status !== "ok" || !state.suggestions || !state.at || !button.current?.form) return;
    const filled = apply(button.current.form, state.suggestions);
    const at = state.at;
    requestAnimationFrame(() => setResult({ at, filled }));
  }, [state]);

  const done = result && result.at === state.at;
  return (
    <div className="space-y-3">
      <button
        ref={button}
        type="button"
        onClick={() => {
          const form = button.current?.form;
          if (form) startTransition(() => action(new FormData(form)));
        }}
        disabled={pending}
        className="rounded-full bg-violet px-6 py-3 font-bold text-white hover:brightness-110 disabled:opacity-60"
      >
        {pending ? "Reading your resume…" : "✨ Fill my profile from my resume"}
      </button>
      <p className="text-sm text-muted">
        {hasSavedResume ? "Uses the file you choose above, or your saved resume. " : "Choose your file above first. "}
        Alluride uses AI (Anthropic&apos;s Claude) to read your resume and suggest answers. It only fills empty boxes. Check everything before you save.
      </p>
      <div aria-live="polite">
        {state.status === "error" && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-800">{state.message}</p>}
        {state.status === "ok" && done && (
          <p className="rounded-2xl bg-lavender px-4 py-3 font-semibold">
            {result.filled > 0
              ? `We filled in ${result.filled} ${result.filled === 1 ? "answer" : "answers"}, highlighted in purple. Check and change anything, then click Save.`
              : "We didn't find anything new to add. Your form already has what your resume shows."}
          </p>
        )}
      </div>
    </div>
  );
}
