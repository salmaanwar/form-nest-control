<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

# Forms Management: rules for every change

Forms Management is a module inside MEM (maintenance management). Users create form templates, link them to PM jobs, fill them in, and follow the submissions. This project is a clickable demo with **sample data only: no database and no login**.

## Design system (NERA)
- All colours, sizes and spacing are tokens in `src/styles.css`. Use Tailwind classes that map to them (`bg-card`, `text-muted-foreground`, `text-subtitle`, `border-border`, `text-danger-text`). Never write a hex colour in a component.
- Dark is the default. Every screen must also work in light.
- Font: Poppins. Page title 20 semibold, section title 18 medium, card title 16 medium, body 14, small text 12. Sentence case, never all caps.
- Page background `bg-background`; cards `bg-card`, `rounded-xl` (16), padding 24. Table rows inside a card use `bg-background`, so they stand out from it.
- Spacing steps: 4, 8, 16, 24, 40. Two inputs side by side on one row always have an 8 px gap.
- Reuse what exists before building anything new: `src/components/ui/*`, `src/components/ds/*`, `StyledTable`, `TableRowActions`, `TablePagination`, `ConfirmDeleteDialog`, `shell/PageTitle`.
- Icons come only from `src/lib/icons.tsx`. Add a missing one there.

## Badges
`<Badge variant="…">`: `success` = Active, `danger` = Overdue or Blocked, `info` = Active job, `pending` = Pending, `neutral` = Completed, Inactive, Not started. "Completed with Overdue" is `pending` with the `Flag` icon before the text.

## Tables and lists
- Row actions are icon-only and appear on hover, at the right end of the row.
- Search and filters use `PageToolbar` above the table (search box, then a Filter button that opens the drawer).
- Pagination is always `TablePagination`, with real counts ("Showing 1 to 5 of 10 forms").
- "+N more" is a secondary Button with a chevron, never a badge.
- Every list has an `EmptyState`.

## Content
- Dates: `22 Oct, 2026`, with time `22 Oct, 2026 | 12:35`. Show the time only when it matters. Use `src/lib/date-format.ts`.
- Breadcrumbs only when there are two levels or more.
- Actions that are not available are hidden, never greyed out.
- Toasts appear on the list page after the action, not on the builder or form page.

## Product decisions (do not add these back)
- No drafts. Leaving a form with changes asks to discard it.
- No prerequisite forms.
- No audit trail, actions log or "edited by".
- A field's type can't change after it is added: delete the field and add a new one.
- A Yes / No field has one follow-up question at most.
- Forms have a name only, no description.

## Pages
`/form-templates`, `/submitted-forms`, `/forms-overview`. The sidebar holds only these three: never add the other MEM items (Dashboard, Calendar, jobs, Cost…). The sidebar and top bar follow the MEM staging site (Syntro look). Each new page starts with `PageTitle` and sets its own title in `head()`.
