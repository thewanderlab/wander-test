# Folio

A fictional freelance invoicing SaaS for testing Wander edits. Run `bun run dev`
to install pinned dependencies and open http://127.0.0.1:5173. The server respects
`PORT` and serves relative assets for Wander’s `/preview/` route.

Create an invoice, inspect a row, mark it paid, print it, or export filtered
results as CSV. English and Traditional Chinese are available in both themes.
All sample data and changes stay in browser storage. No payments, accounts,
mail delivery or real customer records are involved.

Run `bun test` for invoice rules and `bun run build` to check the React bundle.
