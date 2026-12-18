# cross-table

A single-page app that helps students solve the classic two-way table
("tableau croisé") exercise: a population split by two criteria, with a few
numbers given and the rest to work out.

1. **Enter the data** — rename the rows and columns (2 to 5 of each) and type
   the numbers the exercise gives. The app says when the table can be solved.
   "Random table" skips this step with a generated exercise (names from
   `src/themes.ts`, random numbers).
2. **Complete the table** — fill in the missing cells; each answer is checked
   on Enter or when leaving the cell.
3. **Explore proportions** — pick a part (an inner cell, or a row or column
   total) and a whole (a total): the app writes the proportion as a sentence, a fraction, its
   reduction and a percentage.

The interface is in English and French.

Same stack as `../solver`: Bun, Preact, zustand, KaTeX.

```bash
bun install
bun run dev      # dev server on http://localhost:3000
bun test         # unit tests
bun run build    # production build into dist/
```

## Layout

- `src/math/table.ts` — solvability check (the known numbers are a linear
  system on the inner cells) and totals.
- `src/math/proportion.ts` — fraction reduction, percentage, TeX.
- `src/store.ts` — the whole app state and the three steps.
- `src/components/` — one component per file.
- `src/i18n.ts` — every user-visible string, in both languages.
