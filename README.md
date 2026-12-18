# All work: redesign

A redesign of the "All work" screen so late and blocked work is obvious in under 5 seconds.

**Live:** https://wyrdlabwork.vercel.app/

**Repo:** https://github.com/Mohityadav05/wyrd_lab_work_Assignment

## The 3 questions (10 am)
1. What is late or due today?
2. What is blocked?
3. What is waiting on the client, and what is mine to do?

## How the design answers them
| Question | Answer in under 5 seconds |
|---|---|
| 1 | **Late** and **Due today** summary cards, plus red "Nd late" labels and a red left edge on late rows |
| 2 | **Blocked** card and a Blocked group pinned at the top |
| 3 | **Client review** card (every item waiting on the client, including late ones), a "Waiting on client" group for the rest, and the **owner dropdown** to see one person's work |

## What I removed, grouped and moved, and why
- **Removed:** the 9-column table. Every column had the same weight, which hid the urgent work.
- **Moved (not dropped):** ID, Type, Priority and exact Due date now sit in an expandable row detail. All information is still there. Priority is used for sorting within each group.
- **Grouped:** Blocked, Late, Due today, Waiting on client, Coming up, Done (collapsed). Each item appears in the first matching group, so nothing is shown twice.
  - An item that is both blocked and late appears once, under Blocked.
  - Late or due-today items that are in client review appear under Late or Due today.
  - The summary cards still count these items, so a card can show a higher number than the group beside it.
- **Reordered:** by group urgency, then due date, then priority.
- **Added:** summary cards that act as filters, relative due labels ("3d late", "Today"), client chips, an owner dropdown with full names on hover, and search.
- **Why:** at 10 am the person is scanning for risk, not browsing a list. Late and blocked work is loud and everything else is quiet. "Waiting on client" is its own group because that work is late for a different reason than team delays.

## States
- Normal: `/`
- Empty: `/?state=empty`
- Overloaded (5x data): `/?state=overload`. The real items are repeated 5 times with suffixed IDs (e.g. WRD-101-2). Each group shows 15 rows with a "Show N more" button.

## Data notes
- No fields added to the data.
- "Late" means due before `today` in the data (2026-11-20) and not done.
- Done items are collapsed by default.

## Responsive and themes
- Laptop: sidebar plus a row layout. Phone: stacked row layout, a scrollable client chip row, and 16px inputs to prevent iOS zoom.
- Light and dark themes with a toggle. The default follows the system setting, and the choice is saved.

## How I used AI
I used Claude to help plan the layout and to draft the HTML, CSS and JavaScript. I chose the 3 questions, tested the page in the browser and on my phone, checked the card counts against the data, and edited the code as I went.

## Run locally
```bash
npx serve .
```
Open http://localhost:3000