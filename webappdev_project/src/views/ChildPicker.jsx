"use client";

import { useEffect, useId, useRef, useState } from "react";

// A child selector you can type in or scroll: typing narrows the list, and the
// arrow keys, Enter or a click choose a child.
//
// `options` are { id, firstName, lastName, note? }. Use `value` and `onChange`
// inside a React form, or `name` and `defaultValue` inside a plain form, where
// the chosen child's id is sent under `name`.
export default function ChildPicker({ id, options, value, onChange, name, defaultValue = "", required = false, className = "" }) {
  const listId = useId();
  const inputRef = useRef(null);
  const [inner, setInner] = useState(String(defaultValue));
  const [typed, setTyped] = useState(null); // null while the box shows the chosen child's name
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const chosenId = String(value !== undefined ? value : inner);
  const label = (option) => `${option.firstName} ${option.lastName}${option.note ? ` (${option.note})` : ""}`;
  const chosen = options.find((option) => String(option.id) === chosenId);
  const text = typed ?? (chosen ? label(chosen) : "");
  const needle = (typed ?? "").trim().toLowerCase();
  const matches = options.filter((option) => label(option).toLowerCase().includes(needle));

  // Typing a name is not enough: a child has to be chosen from the list.
  useEffect(() => {
    inputRef.current?.setCustomValidity(required && !chosen ? "Please choose a child from the list." : "");
  }, [required, chosen]);

  const choose = (option) => {
    const next = option ? String(option.id) : "";
    setInner(next);
    onChange?.(next);
    setTyped(null);
    setOpen(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive(open ? (active + step + matches.length) % Math.max(matches.length, 1) : 0);
      setOpen(true);
    } else if (event.key === "Enter" && open && matches[active]) {
      event.preventDefault(); // choose the child instead of submitting the form
      choose(matches[active]);
    } else if (event.key === "Escape") {
      setTyped(null);
      setOpen(false);
    }
  };

  return (
    <div className="relative">
      {name && <input type="hidden" name={name} value={chosenId} />}
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && matches[active] ? `${listId}-${matches[active].id}` : undefined}
        autoComplete="off"
        placeholder="Type a name or pick from the list"
        value={text}
        onChange={(event) => {
          // Typing clears the earlier choice until a child is chosen again.
          if (chosen) {
            setInner("");
            onChange?.("");
          }
          setTyped(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={() => {
          // Leaving the box with one child left in the list chooses that child.
          if (!chosen && needle && matches.length === 1) choose(matches[0]);
          setTyped(null);
          setOpen(false);
        }}
        onKeyDown={handleKeyDown}
        className={className}
      />
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-60 w-full min-w-56 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 text-left text-sm shadow-lg"
        >
          {matches.map((option, index) => (
            <li
              key={option.id}
              id={`${listId}-${option.id}`}
              role="option"
              aria-selected={String(option.id) === chosenId}
              // Keeps the text box focused, so the click arrives before the list closes.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
              onMouseEnter={() => setActive(index)}
              className={`cursor-pointer px-4 py-2 ${index === active ? "bg-red-50 text-red-700" : "text-slate-700"} ${String(option.id) === chosenId ? "font-semibold" : ""}`}
            >
              {label(option)}
            </li>
          ))}
          {matches.length === 0 && <li className="px-4 py-2 text-slate-500">No child matches &quot;{typed?.trim()}&quot;.</li>}
        </ul>
      )}
    </div>
  );
}
