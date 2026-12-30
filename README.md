# Dutch Vocab

**English** · [简体中文](README.zh-CN.md)

Learn Dutch with flashcards in English or Chinese. Recall the meaning, reveal the answer, and rate how well you remembered it. The Free Spaced Repetition Scheduler (FSRS) uses your ratings to schedule reviews. Your progress stays in your browser. You don’t need an account.

On your first visit, the app chooses English or Chinese based on your browser preferences. You can search in Dutch or the selected language and see definitions and example translations in that language. Switch under **Settings (设置) → Language / 语言** any time without losing progress or notes.

- [Open Dutch Vocab](https://plusero.github.io/jamo-volcab/)
- The word list covers the full NT2Lex A1–C1 reference list. Definitions, examples and translations still need review. See [content progress](docs/PROGRESS.md) for counts and review status.
- [Sources and credits](#credits) are also available under **Settings → About**.

---

## Everyday use

### Study a card

1. Open **Today** to see how many cards are due, how many new words you have left, and how many cards you’ve reviewed.
2. Select **Start studying**. Read the Dutch word and **try to recall its meaning** before selecting **Show answer**.
3. Choose the rating that best describes your recall.

| Rating | When to use it |
|---|---|
| Forgot | You couldn’t recall the meaning. **Choose this even if the answer looked familiar once you saw it.** |
| Hard | You remembered the meaning with effort. |
| Good | You remembered it without much effort. |
| Easy | You remembered it immediately. Enable this optional button under **Settings → Study**. |

Cards marked **Forgot** come back soon, from about a minute for a new word to as long as a day for a word you already know. **Today** counts those due later the same day under “more later today”.

- **I already know this** appears on new words. The word won’t come up again, and it doesn’t use your daily new-word allowance. To study it after all, open the word from **Words** and select **Learn it anyway**.
- **Undo** reverses your last rating or your last **I already know this**.
- **Skip** sets the card aside for this round without changing its schedule.
- **Suspend** takes the card out of circulation until you resume it in the word details.
- **Details** shows meanings, word forms and examples. You can also add notes or star a card.

On a keyboard, press `Space` to reveal the answer and `1`, `2`, `3` or `4` to rate it. The fourth shortcut requires **Easy** to be enabled.

**Textbook frequency rank** appears on cards, in **Words**, and in the word details. A lower number means the word occurs more frequently in textbooks. The app ranks all original NT2Lex entries by descending `SFI@TOTAL`, breaks ties using the original row order, and keeps the best rank for merged entries. Unmatched entries show “n/a”. See [how ranks are calculated](docs/CONTENT_SOURCES.md#教材词频排名).

**CEFR level** is the first level where the entry appears in NT2Lex. Look beside the part of speech on a card, in **Words**, or below the word title in **Details**. The labels “to review” and “weak evidence” flag uncertain levels. The app keeps the original level until someone reviews the suggestion. Expand **CEFR level evidence (NT2Lex)** to see the raw data. The default checks use frequency F ≥ 2 and dispersion D > 0. These thresholds are project heuristics without official validation. See [how levels are assessed](docs/CONTENT_SOURCES.md#cefr-首次出现与可靠性复核).

### Choose your starting level

Pick a level on **Today** before your first card, or change it any time under **Settings → Study**. The level decides which new words you see. Words you’ve already started keep their reviews.

| Level | New words |
|---|---|
| A0 | Everything, with the most common words first |
| A1 | A1 words first, then higher levels. Skips about 200 of the most common words, such as *de*, *zijn* and *en* |
| A2, B1, B2, C1 | Words at that level first, then higher levels. Skips all words below it |

**The CEFR label decides which words you get. Frequency only decides their order within a level.** They are separate facts about each word, both from NT2Lex.

| | What it tells you | What it does here |
|---|---|---|
| CEFR label | The lowest level whose textbooks contain the word | Decides which new words you get |
| Frequency | How often the word appears in textbooks | Puts more common words first within a level |

The two don’t always agree. *De koning* is the 140th most common word, but it’s labelled A2 because it doesn’t appear in the A1 textbooks. If you start at B1, you won’t get it as a new word.

- **Rank ranges:** each option shows a range of textbook frequency ranks, where 1 is the most common word. From A1 up, it covers the middle half of the words with that label, so ranges overlap. It’s a guide to how common the words are, not a rule for which ones you get.
- **A0 and A1:** NT2Lex has no A0 label, so this is the one place where frequency decides which words you get. A1 skips the words labelled A1 that rank in the top 200. A0 includes them, and its range shows their ranks.
- **Uncertain labels:** about 59% of entries are marked “weak evidence”, so some words will feel too easy or too hard for their level. Use **I already know this** for the easy ones and **Skip** or **Suspend** for the hard ones.

See [the exact rules](docs/CONTENT_SOURCES.md#起始等级与新词顺序) (in Chinese).

### Set your daily workload

Under **Settings → Study**, the default daily goal is 60 cards, including up to 20 new words. More reviews leave less room for new words. The app sets your allowance when you first open it each day. Refreshing the page keeps that allowance. A new study day starts at 4 a.m. in your selected time zone.

### Look up words and hear pronunciation

After revealing an answer or opening the word details, you can use these tools.

- **Google Translate** opens a translation of the word or example sentence.
- **DeepL word** and **DeepL example** open DeepL with the Dutch text filled in. The target language follows the app language.
- **ChatGPT** and **Claude** open with a question about the current word and its Dutch examples already filled in.
- **Gemini**, **Qwen** and **Doubao** copy the question to your clipboard and open the service. Paste the question into the chat. The buttons carry a “paste” label. Qwen and Doubao appear only in the Chinese interface.
- **Van Dale** opens the subscription dictionary. Sign in and enter the word to search.
- **Verbix** opens the conjugation page for a Dutch verb. It appears only for verbs.

Under **Settings → Pronunciation**, choose a voice source for both words and examples. Both options support normal and slow playback. Backups include your choice.

- **Device voice** is the default. Choose a Dutch voice installed on your device. On iPhone, turn off Silent Mode to hear it.
- **Online (Google)** sends the Dutch text to Google when you tap the speaker and plays the generated audio immediately. It works with iPhone Silent Mode on. It requires an internet connection, and the unofficial Google Translate endpoint may limit requests or become unavailable.

---

## Back up and restore your progress

Your study data lives in the current browser. Clearing site data can erase it, and other browsers or devices have their own storage. **Export a backup regularly.** The **Today** page reminds you if more than seven days have passed since your last export.

### Export a backup

Go to **Settings → Data → Export backup**.

- On iPhone, choose **Save to Files** in the share sheet and save to iCloud Drive or your device.
- On a computer, the browser downloads a file named `dutch-vocab-backup-<timestamp>.json`.

Backups stay small because they contain only your study data, including progress, review history, notes and settings. The app supplies the vocabulary separately.

### Import a backup

Go to **Settings → Data → Import backup** and select the file. Check the backup date and card count in the confirmation dialog.

> **Importing replaces all study data in this browser.** If you have new progress here, export it first. You can’t merge two backups.

If the file is corrupt or has an invalid format, the app reports an error and leaves your existing data intact.

### Switch devices

Study on one device at a time to keep a single history.

1. Export a backup on the old device.
2. Open the app on the new device and import the backup.
3. Continue studying on the new device.

If you study on both devices independently, importing one device’s backup will overwrite the other device’s progress.

---

## Use Dutch Vocab on iPhone

1. Open [Dutch Vocab](https://plusero.github.io/jamo-volcab/) in Safari.
2. Tap **Share → Add to Home Screen**.
3. Launch the app from its Home Screen icon. Once the app has cached its files, you can study offline.

**Safari and the Home Screen app may store data separately.** If you started studying in Safari, export a backup there and import it into the Home Screen app.

**Turn off Silent Mode to hear the default device voice.** Online pronunciation also works with Silent Mode on.

## Update the app

When a new version is available, a banner appears at the bottom of the app. Choose **Update** to reload immediately or **Later** to defer the update until a future visit. Updates preserve your study data.

## Troubleshooting

| Problem | What to do |
|---|---|
| “Something went wrong” | Select **Export backup** first, then **Reload**. If the error returns, record the error message. |
| Missing progress | Check whether you opened a different browser, a private window or the Home Screen app. If your data was cleared, restore your latest backup. |
| Private browsing | Use a regular browser window. Private windows may discard progress when you close them. |
| Silent or failed pronunciation | Test both sources under **Settings → Pronunciation**. For online audio, check your connection and any error message. For device speech, choose an available Dutch voice. On iPhone, turn off Silent Mode or switch to online pronunciation. |

---

## Deploy to GitHub Pages

The [GitHub Actions workflow](.github/workflows/deploy.yml) builds and publishes the site.

1. In the GitHub repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Push to `main`.
3. Follow the workflow under **Actions**. It checks types, runs lint and tests, validates the vocabulary, then builds and deploys the site.
4. Open `https://<owner>.github.io/<repository>/`.

Each subsequent push to `main` triggers deployment. Pull requests run the checks and build without publishing.

The workflow sets `BASE_PATH` from the repository name. For a custom domain serving the app at the root or a root site at `<owner>.github.io`, set `BASE_PATH` to `/`.

> Anyone can open the public GitHub Pages site. Each visitor’s progress stays in their own browser.

## Local development

Use Node.js 24.

```bash
npm ci                    # Install dependencies
npm run content:build     # Generate vocab.json and vocab-en.json before the first run
npm run dev               # Start the dev server at http://localhost:5173/dutch-vocab/

npm run typecheck
npm run lint
npm test                  # Unit tests
npm run test:integration  # Study flow and backups
npx playwright install chromium                # Once before the first end-to-end run
npx playwright test --project=desktop-chrome   # Study, refresh, export and import
```

Sections 1–2 of the [implementation plan](docs/Dutch_Vocabulary_App_Implementation_Plan.md) describe the coding conventions. Validate data when importing backups and building the vocabulary. Let unexpected errors reach the top-level error page.

## Maintain the vocabulary

The build combines `content/curated/*.json` into `public/vocabulary/vocab.json`. Matching files in `content/translations/en/` hold English translations keyed by sense ID. The build writes them to `public/vocabulary/vocab-en.json`. Both files are cached offline. The app parses the English file only when English is selected.

### Prepare a batch

```bash
npm run content:batches -- 6000   # Find outstanding entries among the top 6,000 by frequency
```

Follow the [writing guide](content/work/GUIDE.md) for each `content/work/batch-NNN.json`. You can assign this work to an AI agent. Each batch produces two files.

- `content/curated/batch-NNN.json` contains entries and their senses.
- `content/coverage/ledger/batch-NNN.jsonl` records each reference item as `included` or `excluded`, with a reason for each exclusion.

Whenever you add or edit a sense, update its English entry in `content/translations/en/`. Provide a `gloss`, one English translation per Dutch sentence in `examples`, and matching `collocations` where present. Keep the Dutch phrase in each collocation and translate its explanation into English. Both validation and the build reject missing translations, mismatched counts and leftover Chinese text.

```bash
npm run content:validate                  # Check structure and required fields
npm run content:coverage                  # Write coverage-report.md and missing-items.csv in content/coverage/
npm run content:coverage -- --all --strict # Check A1–C1 coverage and ledger entries
npm run content:build                     # Build both vocabulary files and order new words by frequency
```

### Review and edit entries

- After reviewing a Chinese sense, change `review` from `"draft"` to `"reviewed"`. This field tracks Chinese review only. The AI-generated English definitions and example translations are drafts based on the Dutch text and still need human review.
- You can edit definitions, examples and word forms without affecting study progress.
- **Keep every published sense and its original `id`.** Study records use that ID. To withdraw a sense, set `"retired": true`.
- Put entries outside the reference list in `content/curated/extra.json`. They do not count toward coverage.

<a id="credits"></a>

## Sources and credits

**Vocabulary and levels**
Thank you to Anaïs Tack, Thomas François, Piet Desmet and Cédrick Fairon for [NT2Lex](https://cental.uclouvain.be/cefrlex/nt2lex/download/) ([2018 paper](https://doi.org/10.18653/v1/W18-0514)). Dutch Vocab normalizes, merges and filters CGN v01 entries and computes textbook frequency ranks and CEFR levels. The original data and these adaptations are available under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), which requires attribution, noncommercial use and sharing adaptations under the same terms.

**Definitions and examples**
The project used OpenAI’s GPT-6 Luna to expand the Chinese flashcards and Dutch examples. AI also helped draft English definitions and translations from the Dutch text. These drafts need human review. External lookup services open only when you select them.

**Scheduling and pronunciation**
Thanks to Jarrett Ye and the [Open Spaced Repetition](https://github.com/open-spaced-repetition) community for developing [FSRS](https://github.com/open-spaced-repetition/free-spaced-repetition-scheduler). Dutch Vocab schedules reviews with [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs). Device speech uses the browser’s Web Speech API. Online pronunciation uses [Google Translate](https://translate.google.com/).

**Software and icons**
The app uses React, React Router, Dexie, Zod, TypeScript, Vite, vite-plugin-pwa and Workbox. Pillow generates the app icons. The [third-party notices](public/third-party-licenses.txt) credit Simple Icons, LobeHub and the official Doubao avatar. Production builds include the bundled dependency licenses in `dependency-licenses.txt`.

See [content sources](docs/CONTENT_SOURCES.md) for full citations, processing rules and license scope for both NT2Lex editions. Run `npm run content:fetch` to download and verify the original TSV files, which are excluded from the repository. The full reference list is in `content/manifests/reference-set-all-v1.json`. The original B1 list is also retained. The coverage ledger maps each reference item to its included senses or explains its exclusion.

## Repository layout

```text
src/domain/        TypeScript types, study days, scheduling (ts-fsrs) and daily plans
src/application/   Study sessions, backups, vocabulary, notes and settings
src/data/db.ts     IndexedDB (Dexie) tables for cards, reviewLogs, dayPlans, notes and settings
src/features/      App pages
src/i18n/          Chinese and English interface text
src/platform/      Lookup links, speech and file sharing
content/           Vocabulary, English translations, reference lists and coverage ledger
scripts/           Vocabulary scripts (fetch / normalize / batches / validate / coverage / build)
tests/             Unit, integration and end-to-end tests
docs/              Implementation plan, progress and content sources
```
