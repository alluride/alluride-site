import { CATEGORIES_BY_GROUP } from "@/lib/job-categories";

/**
 * <option>s for a category dropdown, listed under their group.
 * withGroupChoices adds "All <group>" choices (value "all-<group>") for search filters.
 */
export function CategoryOptions({ withGroupChoices = false }: { withGroupChoices?: boolean }) {
  return (
    <>
      {CATEGORIES_BY_GROUP.map((g) => (
        <optgroup key={g.group} label={g.label}>
          {withGroupChoices && <option value={`all-${g.group}`}>All {g.label}</option>}
          {g.categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </optgroup>
      ))}
    </>
  );
}
