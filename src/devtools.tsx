"use client";
import { useState, type ReactElement } from "react";

export function StateInspector<K extends string>({
    stories,
    label = "Preview state",
}: {
    stories: Record<K, { render: () => ReactElement }>;
    label?: string;
}) {
    const names = Object.keys(stories) as K[];
    const [selected, setSelected] = useState<K | undefined>(names[0]);
    const key =
        selected && Object.hasOwn(stories, selected) ? selected : names[0];
    if (key === undefined) return null;
    return (
        <section>
            <label>
                {label}{" "}
                <select
                    value={key}
                    onChange={(event) => setSelected(event.target.value as K)}
                >
                    {names.map((name) => (
                        <option key={name} value={name}>
                            {name}
                        </option>
                    ))}
                </select>
            </label>
            <div key={key} aria-live="polite">
                {stories[key].render()}
            </div>
        </section>
    );
}
