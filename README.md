# Red Seal Certification — Practice Quiz

A 100% static, mobile-first quiz simulator for practising the **Red Seal / Millwright** certification.
Built for daily use on iPhone (Safari) and hosted on GitHub Pages. No build step, no back-end —
just HTML, CSS and vanilla JavaScript.

## How it works
- Each test draws **20 random questions** from the whole bank (no repeats within a test).
- One question at a time, with **instant feedback**: the correct answer turns green, a wrong
  choice turns red, then **Next** unlocks.
- A **timer** starts on the first question and stops on the 20th.
- The **result screen** shows your score, percentage, total time, average time per question,
  a pass/fail message (**70%** is the Red Seal pass mark), and a review of every question you missed.

## Structure
```
index.html          → main page
css/styles.css      → styles (mobile-first, safe-area aware)
js/app.js           → quiz engine
data/questions.json → question bank
data/REVIEW.md      → extraction report (verify the extracted questions here)
```

## Question bank
Questions were extracted from the source exam PDFs. Their official answer keys were machine-readable,
so the correct answers come straight from those keys. See **[data/REVIEW.md](data/REVIEW.md)** for the
full list, the questions that reference images/diagrams (marked `"needsImage": true`), and anything
that needs manual attention.

### Adding more questions
Append objects to `data/questions.json` using this schema:
```json
{
  "id": 290,
  "question": "Question text",
  "options": ["A", "B", "C", "D"],
  "correctIndex": 2,
  "explanation": "optional",
  "category": "optional"
}
```
`correctIndex` is 0-based (0 = first option). Two to five options are supported.

## Deploy (GitHub Pages)
Settings → Pages → **Build and deployment: Deploy from a branch** →
Branch: `main`, Folder: `/ (root)` → Save.
