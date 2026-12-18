# All work: redesign

A redesign of the "All work" screen so late and blocked work is obvious in under 5 seconds.

**Live:** <your-live-link>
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
| 3 | **Client review** card and a "Waiting on client" group; the **owner dropdown** shows one person's work |

## What I removed, grouped and moved, and why
- **Removed:** the 9-column table. Every column had the same weight, which hid the urgent work.
- **Moved (not dropped):** ID, Type, Priority and exact Due date now sit in an expandable row detail. All information is still there.
- **Grouped:** Blocked, Late, Due today, Waiting on client, Coming up, Done (collapsed). Each item appears in the first matching group, so nothing is shown twice.
- **Reordered:** by group urgency, then due date, then priority.
- **Added:** summary cards that act as filters, relative due labels ("3d late", "Today"), client chips, an owner dropdown with full names on hover, and search.
- **Why:** at 10 am the person is scanning for risk, not browsing a list. Late and blocked work is loud and everything else is quiet. "Waiting on client" is its own group because that work is late for a different reason than team delays.

## States
- Normal: `/`
- Empty: `/?state=empty`
- Overloaded (5x data): `/?state=overload`. Each group shows 15 rows with a "Show N more" button.

## Data notes
- No fields added to the data.
- "Late" means due before `today` in the data (2026-11-20) and not done.
- Done items are collapsed by default.

## Responsive and themes
- Laptop: sidebar plus a row layout. Phone: stacked row layout, a scrollable client chip row, and larger tap targets.
- Light and dark themes with a toggle. The default follows the system setting, and the choice is saved.

## How I used AI
<Write this yourself. Be specific and honest.> For example: I used Claude to talk through the layout and to draft the JavaScript and CSS. I decided the 3 questions, tested it in the browser and on my phone, fixed the issues I found, and made the final design decisions.

## Run locally
```bash
npx serve .
```
Open http://localhost:3000