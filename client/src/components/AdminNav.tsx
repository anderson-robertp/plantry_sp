import { NavLink } from "react-router-dom";

const tabs = [
  { to: "/admin/ingredients", label: "Ingredients" },
  { to: "/admin/submissions", label: "Recipe suggestions" },
];

/** Switches between the admin pages. */
export function AdminNav() {
  return (
    <nav aria-label="Admin" className="mb-5 flex gap-1 border-b border-line">
      {tabs.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          className={({ isActive }) =>
            `-mb-px min-h-11 border-b-2 px-3 py-2 text-sm font-medium sm:min-h-0 ${
              isActive ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"
            }`
          }
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}
