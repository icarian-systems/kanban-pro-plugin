# Kanban for Professionals

Kanban boards for Obsidian that open the boards you already have. Plan on a drag-and-drop board, then look at the same cards as a table or a list. Everything is stored as plain markdown in your vault.

![Kanban for Professionals: board view](docs/01-hero-board.png)

**Free:** Board, Table and List views, drag-and-drop with undo/redo, inline metadata, embeds, and a board validator. **Pro ($5.99 one-time, covers all 1.x updates):** Saved Views, Dashboard, recurring cards, time tracking and calendar export. [Free vs Pro](#free-vs-pro)

## Already have Kanban boards?

Kanban for Professionals reads and writes the same `kanban-plugin: board` markdown format as the community [Kanban plugin](https://github.com/mgmeyers/obsidian-kanban). Your existing boards open without conversion.

To check before you trust it with a real board, run **Validate board**. It round-trips the file through the parser and reports any byte-level difference.

This is an independent project, not affiliated with or endorsed by that plugin or its authors.

## What you get for free

- **Board, Table and List views** of the same cards. Switch with one click; nothing is duplicated.
- **Drag-and-drop** between lanes, with gesture-scoped undo and redo.
- **Inline editing** on the card, plus a detail panel for description, subtasks, due date and tags.
- **Embed a board** in any note with a `kanban-plugin` code block.
- **Inline metadata**: due dates, tags, priorities and Dataview fields become chips. The raw tokens stay in your markdown, so Dataview and Tasks keep working ([syntax below](#working-with-cards)).
- **Works on mobile** (Obsidian for iOS and Android).
- **No analytics or telemetry.** Boards never leave your vault.

| Saved Views & right rail | Table view |
|---|---|
| ![Saved Views](docs/02-saved-views.png) | ![Table view](docs/03-table-view.png) |

## Free vs Pro

The core plugin is free. **Payment is required for Pro**, including the **2027 Personal Plan** board template. You can create blank boards without paying.

**Upgrade prompts** appear inside the plugin: in the board's **Explore Pro** sidebar card, the Dashboard, **Settings → Kanban for Professionals → Pro**, and when you select a locked feature or template. Selecting the planner without a licence opens Pro settings instead of creating a file. There are no promotional pop-ups on startup or update.

| | Free | Pro |
|---|---|---|
| Board, Table, List views | ✅ | ✅ |
| Drag-and-drop, undo/redo, inline editing, embeds | ✅ | ✅ |
| Inline metadata, board validator | ✅ | ✅ |
| Saved Views (named, reusable filters) | | ✅ |
| Dashboard (overdue / due-soon counters, rollups) | | ✅ |
| Recurring cards | | ✅ |
| Time tracking (per-card timer) | | ✅ |
| Calendar (.ics) export | | ✅ |
| 2027 Personal Plan template | | ✅ |

Your boards are never locked. They are plain markdown and open without a licence.

---

## Installation

### From Obsidian (recommended)

1. Open **Settings → Community plugins** and make sure *Restricted mode* is **off**.
2. Click **Browse**, search for **Kanban for Professionals**.
3. Click **Install**, then **Enable**.

### Manual install

1. Download `manifest.json`, `main.js`, and `styles.css` from the [latest release](https://github.com/icarian-systems/kanban-pro-plugin/releases/latest).
2. Copy them into `<your-vault>/.obsidian/plugins/kanban-pro-boards/`.
3. Reload Obsidian, then enable the plugin under **Settings → Community plugins**.

> Want pre-release builds? Install via [BRAT](https://github.com/TfTHacker/obsidian42-brat) and point it at `icarian-systems/kanban-pro-plugin`.

---

## Getting started

1. **Create a board.** Click the Kanban ribbon icon in the left sidebar, or run **Kanban for Professionals: Create new board** from the command palette (`Cmd/Ctrl+P`). Obsidian opens a new note with three empty lanes.
2. **Add cards.** Click **+ Add card** at the bottom of a lane and start typing. Press `Enter` to save.
3. **Move cards.** Drag a card between lanes. Changes write straight back to the markdown file.
4. **Edit a card.** Click the card title to edit in place, or open the **detail panel** for description, subtasks, due date, and tags.
5. **Switch views.** Use the **Board / Table / List / Dashboard** tabs at the top to see the same cards a different way.

A guided walkthrough is always available via **Kanban for Professionals: Show getting started**.

### Opening an existing board

Any note whose frontmatter contains `kanban-plugin: board` opens as a board automatically, including boards made with the original Kanban plugin. Nothing to convert.

### On mobile

The board works on Obsidian for iOS and Android:

- **Press and hold** a card briefly to pick it up and drag it.
- **Long-press** a card to open its detail panel.

---

## Working with cards

Type these tokens directly into a card's text and Kanban for Professionals renders them as chips. The raw tokens stay in your markdown, so other plugins (Dataview, Tasks) keep working too.

| You want… | Type this | Example |
|---|---|---|
| A due date (Kanban native) | `@{YYYY-MM-DD}` | `@{2026-06-21}` |
| A time of day | `@@{HH:mm}` | `@@{09:30}` |
| A due date (Tasks emoji) | `📅 YYYY-MM-DD` | `📅 2026-06-21` |
| A due date (Dataview) | `[due:: YYYY-MM-DD]` | `[due:: 2026-06-21]` |
| A tag | `#tag` | `#backend` `#client/acme` |
| An assignee / any field | `[key:: value]` | `[assignee:: rosa]` |
| A priority | `🔺 ⏫ 🔼 🔽 🔻` | `Ship release ⏫` |
| A repeating card (RFC 5545) _(Pro)_ | `[rrule:: …]` | `[rrule:: FREQ=WEEKLY;BYDAY=MO]` |
| A repeating card (plain English) _(Pro)_ | `[repeats:: …]` | `[repeats:: every monday at 9am]` |
| A block reference | `^id` (line end) | `^card-42` |

Kanban for Professionals also recognizes the broader [Tasks plugin](https://publish.obsidian.md/tasks/) emoji set (⏳ scheduled, 🛫 start, ✅ done, ❌ cancelled, ➕ created, 🆔 id, 🏁 on-completion). The full grammar lives in [`docs/inline-meta.ebnf`](docs/inline-meta.ebnf).

---

## Views

- **Board**: the classic Kanban columns; drag cards between lanes.
- **Table**: a sortable grid (title, lane, due, tags, assignee, status). Good for scanning a lot of cards at once.
- **List**: a compact, linear read of every card.
- **Dashboard** _(Pro)_: overdue / due-soon counters and cross-lane rollups.

The **right rail** holds Saved Views, the active timer, linked notes, and integrations. Use the **Filter** and **Search** controls in the toolbar to narrow any view.

---

## Commands

Open the command palette with `Cmd/Ctrl+P`; every entry is prefixed **Kanban for Professionals:**. None ship with a default hotkey. Assign your own under **Settings → Hotkeys**.

| Command | What it does |
|---|---|
| **Create new board** | Create a new board, or open an existing one. |
| **Cycle view mode (Board / Table / List)** | Rotate the active board through the three views. |
| **Open Dashboard** _(Pro)_ | Open the dashboard for the active board. |
| **Insert from template** | Insert cards from a saved template into the active board. |
| **Undo last drag** / **Redo** | Step through the board's gesture-scoped history. |
| **Validate board** | Round-trip the active file through the parser and report any byte diff. |
| **Canonicalize this board** | Rewrite inline tokens into the canonical order (opt-in). |
| **Export board to calendar (.ics)** _(Pro)_ | Write an `.ics` of every dated card next to the board file. |
| **Activate Pro license** | Open the Pro pane (or activate a stored key). |
| **Show getting started** | Reopen the onboarding walkthrough. |
| **Rebuild vault index** | Rebuild the cross-board index used by Saved Views and the dashboard. |

---

## Settings

Open **Settings → Community plugins → Kanban for Professionals** (or the gear on the plugin). The settings are grouped into tabs:

- **General**: board defaults and behavior.
- **Appearance**: view and styling options.
- **Pro**: license status, activation, revalidation, and deactivation.
- **Integrations**: Calendar (.ics) export _(Pro)_.

| Pro / license | Integrations |
|---|---|
| ![Pro license settings](docs/04-pro-license.png) | ![Integrations settings](docs/05-integrations.png) |

---

## Pro

Pro includes the 2027 Personal Plan template and the features below. It costs **$5.99, paid once**, and that covers all 1.x updates. There is no subscription.

| Feature | What it does |
|---|---|
| **Saved Views** | Name a filter once (Due this week, Assigned to me, Overdue, Recurring, or your own) and reuse it from the right rail. |
| **Dashboard** | Overdue and due-soon counters and rollups across your boards. |
| **Recurrence** | Cards that repeat: `[rrule:: …]` (RFC 5545), plain English such as `[repeats:: every monday at 9am]`, or the 🔁 emoji. |
| **Time tracking** | A timer on each card, with an active-timer pill in the right rail. |
| **Calendar export** | Writes an `.ics` file of every dated card next to the board file. |

**Free stays free.** Pro doesn't remove or limit anything in the free plugin, and your boards stay plain markdown whether or not you have a licence. Deactivating a licence preserves everything.

**How to buy and activate**

1. Buy a licence at the [checkout page](https://icarian-systems.lemonsqueezy.com/checkout/buy/d404fb1f-3961-4a3a-9715-8eb4d784fa5e). <!-- TEMPORARY: Lemon Squeezy stops processing 2027-03-31; replace with the Stripe link at migration -->
2. In Obsidian, open **Settings → Kanban for Professionals → Pro**, enter the email and key from your purchase, and click **Activate**.

**How licensing works.** Activation requires an internet connection. The plugin verifies your saved licence token offline at startup. See [Privacy](#privacy--network-use) for background checks.

By [Icarian Systems](https://icariansystems.com).

---

## Privacy & network use

Your boards are **local Markdown**. The plugin does not upload vault contents, notes, cards or file paths. It contacts the licensing Worker at `kanban-pro-license.icariansystems.workers.dev` over HTTPS:

- **Activation:** when you activate Pro, the plugin sends your purchase email and licence key in exchange for a signed token.
- **Revalidation:** if a token is stored, the plugin sends it when you choose Revalidate and every seven days while the plugin stays loaded.
- **Revocations:** every 24 hours while loaded, **including on the free tier**, the plugin requests changes to the revocation list. It sends only a numeric cursor (`since`) marking the last update, not your email or key.

Calendar (.ics) export writes a file into your vault and contacts no service.

No analytics or telemetry are collected. All HTTP goes through Obsidian's `requestUrl` (CORS-safe, mobile-compatible).

---

## Support & feedback

Found a bug or have a request? Open an issue at [icarian-systems/kanban-pro-plugin](https://github.com/icarian-systems/kanban-pro-plugin/issues).

## Contributing

Building from source, the dev watch loop, the test suite, and the project layout are documented in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [`LICENSE`](LICENSE).
