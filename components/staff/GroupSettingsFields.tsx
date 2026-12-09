"use client";

import { useGroups } from "@/components/GroupsProvider";
import { DICTS } from "@/lib/i18n/dict";
import { GROUP_PALETTE, TIER_SLUGS, colorProblem, type TierSlug } from "@/convex/lib/groups";

export type GroupSettings = {
  name: string;
  full: string;
  tier: TierSlug;
  color: string;
  joinable: boolean;
  infoNote: string;
  parent: string;
};

export const BLANK_SETTINGS: GroupSettings = {
  name: "",
  full: "",
  tier: "support",
  color: GROUP_PALETTE[7],
  joinable: true,
  infoNote: "",
  parent: "",
};

/** Name, tier, color, and signup fields. Used to add and edit groups. */
export default function GroupSettingsFields({
  value,
  onChange,
  slug,
}: {
  value: GroupSettings;
  onChange: (next: GroupSettings) => void;
  slug?: string;
}) {
  const groups = useGroups() ?? [];
  const set = <K extends keyof GroupSettings>(k: K, v: GroupSettings[K]) =>
    onChange({ ...value, [k]: v });
  const colorIssue = colorProblem(value.color);
  const parents = groups.filter((g) => !g.parent && g.slug !== slug);

  return (
    <>
      <label className="f">
        <span className="lbl">Short name (nav, filters, chips)</span>
        <input
          required
          maxLength={30}
          value={value.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="Music Boosters"
        />
      </label>
      <label className="f">
        <span className="lbl">Full name</span>
        <input
          required
          maxLength={100}
          value={value.full}
          onChange={(e) => set("full", e.target.value)}
          placeholder="Senn Music Boosters"
        />
      </label>
      <label className="f">
        <span className="lbl">Section of the homepage</span>
        <select value={value.tier} onChange={(e) => set("tier", e.target.value as TierSlug)}>
          {TIER_SLUGS.map((t) => (
            <option key={t} value={t}>
              {DICTS.en.tiers[t].name}
            </option>
          ))}
        </select>
      </label>
      <label className="f">
        <span className="lbl">Part of another group? (optional)</span>
        <select value={value.parent} onChange={(e) => set("parent", e.target.value)}>
          <option value="">No, it stands alone</option>
          {parents.map((g) => (
            <option key={g.slug} value={g.slug}>
              {g.full}
            </option>
          ))}
        </select>
      </label>

      <div className="full">
        <span className="lbl">Color</span>
        <div className="swatches">
          {GROUP_PALETTE.map((c) => (
            <button
              type="button"
              key={c}
              className="swatch"
              aria-label={c}
              aria-pressed={value.color.toUpperCase() === c}
              style={{ background: c }}
              onClick={() => set("color", c)}
            />
          ))}
          <input
            className="swatch-hex"
            aria-label="Custom color"
            value={value.color}
            onChange={(e) => set("color", e.target.value.trim())}
            placeholder="#2E7D32"
          />
          <span
            className="swatch-preview"
            style={{ background: colorIssue ? "transparent" : value.color }}
          >
            {value.full || "Preview"}
          </span>
        </div>
        {colorIssue ? <p className="form-error">{colorIssue}</p> : null}
      </div>

      <label className="check-line full">
        <input
          type="checkbox"
          checked={value.joinable}
          onChange={(e) => set("joinable", e.target.checked)}
        />
        Parents can join this group&apos;s mailing list
      </label>
      {!value.joinable ? (
        <label className="f full">
          <span className="lbl">Note shown instead of the join button</span>
          <input
            required
            maxLength={200}
            value={value.infoNote}
            onChange={(e) => set("infoNote", e.target.value)}
            placeholder="Information only, pending a vote by the parent group."
          />
        </label>
      ) : null}
    </>
  );
}
