# Publications Admin Page — UX Analysis & Solutions

Analysis of the **Publications** section in [admin.tsx](file:///d:/INTERNSHIP/WEB/aazhi-main/src/routes/admin.tsx#L3502-L3830) (`activeTab === "publications"`).

---

## Why It Feels Messy & Not User-Friendly

1. **No Search, Filter, or Pagination**
   - `repoRecords.filter(r => r.type === "publication")` renders every publication in one flat table. As the catalog grows, finding a specific paper, filtering by subtype (`Journal`, `Conference`, `Book Chapter`), or sorting by date becomes tedious.

2. **Cramped Table & Tiny Typography**
   - Uses custom micro-sizes (`text-4xs`, `text-5xs`, `text-[10px]`) and stacks **Title + Authors + DOI** into a single table cell, making rows tall, visually dense, and hard to scan.
   - There is no empty state when zero publications exist.

3. **Always-Visible `PageHeroEditor` Above Sub-Tabs**
   - `<PageHeroEditor settingsKey="publicationsHero" label="Publications" />` is rendered above the sub-tabs (`Publications Catalog`, `Carousel Groups`, `Carousel Items`), pushing the actual table/workspace down on every sub-tab.

4. **Fragmented Carousel Management (`Carousel Groups` vs `Carousel Items`)**
   - Users have to switch back and forth between two separate sub-tabs (`Carousel Groups` and `Carousel Items`) to create a group and then attach items to it, rather than managing items directly inside each group.

5. **Abrupt Native `confirm()` Dialogs & Inconsistent Labels**
   - Deleting a record uses the browser's blocking `confirm("Remove this publication record?")` instead of a clean in-app confirmation dialog.
   - Minor polish issues like mixed-case headings (`"Publications registry Manager"`) and `"Peer-Reviewed Papers"` as the header even when the table includes conferences and book chapters.

---

## Recommended Solutions

### 1. Add a Toolbar (Search, Subtype Filter, Sort) + Pagination
- Add a compact toolbar above the table with:
  - **Search input** (filters by title, authors, venue, or DOI).
  - **Subtype filter pills** (`All`, `Journal`, `Conference`, `Book` — categorizing both `Book` and `Book Chapter` under `Book`).
  - **Sort toggle** (`Newest first` / `Oldest first`).
- Paginate or virtualize rows (e.g., 15–25 per page) and add a friendly empty state with a primary **Add Publication** CTA.

### 2. Improve Table Readability & Row Hierarchy
- Replace `text-4xs` / `text-5xs` with standard readable sizes (`text-sm` for title, `text-xs` for metadata).
- Display **Subtype** as a clean pill badge, **Date** as a single-line column, and keep **DOI** as a compact clickable link/badge.
- Add a **"View on Site"** link to `/publications` so admins can verify changes immediately.

### 3. Move `PageHeroEditor` Into Its Own Sub-Tab (or Collapsible Accordion)
- Either add a 4th sub-tab (**Page Header / Hero**) or wrap `PageHeroEditor` in a collapsed-by-default accordion so the **Publications Catalog** is immediately visible at the top of the page.

### 4. Unify `Carousel Groups` & `Carousel Items`
- Merge them into a single **Showcase Carousels** sub-tab where each group expands (or opens a side drawer) to show and reorder its own items directly.

### 5. Replace `confirm()` With an In-App Delete Modal
- Use a Radix `Dialog` confirmation modal showing the publication title before deleting, and standardize headings (e.g., `"Publications Manager"` and `"Publications Catalog"`).

---

## Proposed Layout (Before vs After)

### Before
```text
[ Publications registry Manager ]
[ PageHeroEditor (always expanded, takes ~300px) ]
[ Publications Catalog ] [ Carousel Groups ] [ Carousel Items ]
  └─ Flat table (no search, no filter, no sort, no pagination, tiny text-4xs)
```

### After
```text
[ Publications Manager ]                          [ View on Site ↗ ]
[ Publications Catalog ] [ Showcase Carousels ] [ Page Header ]

In "Publications Catalog":
  [ Search title/author/DOI... ]  [ All | Journal | Conference | Book ]  [ Newest ▾ ]  [ + Add Publication ]
  ┌───────────────────────────────────────────────────────────────────────────────────────────────┐
  │ Title & Authors                    │ Venue / Publisher │ Date       │ Type        │ Actions   │
  │ Readable text-sm / text-xs         │                   │            │ [Journal]   │ ✎   🗑    │
  └───────────────────────────────────────────────────────────────────────────────────────────────┘
  Showing 1–15 of N   [ Prev ] [ 1 ] [ 2 ] [ Next ]
```

*(Original code in `src/routes/admin.tsx` is untouched pending your approval.)*
