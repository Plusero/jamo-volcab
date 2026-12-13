# Re-write English glosses of Dutch vocabulary cards, working from the Dutch

A Dutch vocabulary app for Chinese speakers is getting an English version. Each input file is a JSON array of word senses:

```json
{"id": "s-de-article-1", "word": "de", "pos": "article",
 "zh": "定冠词，相当于 the；用于 de 词（阳性、阴性名词）以及所有复数名词",
 "examples": ["De vrouw woont in de stad.", "De kinderen spelen in de tuin."],
 "collocations": ["de man 那个男人", "de kinderen 孩子们（复数一律用 de）"]}
```

For every item, write `gloss` (and `collocations` if the input has them), keyed by `id`:

```json
{
  "s-de-article-1": {
    "gloss": "the (definite article for de-words and all plurals)",
    "collocations": ["de man the man", "de kinderen the children"]
  }
}
```

Everything you write must come FROM THE DUTCH. The Chinese `zh` is only a hint for which meaning (sense) of the Dutch word is meant; never translate the Chinese text itself.

Rules:
- `gloss`: a concise English learner's-dictionary meaning of the Dutch word in THIS sense, as the word is used in the Dutch `examples`. Separate alternative English equivalents with "; ". You may add a short note in parentheses when it helps an English speaker use the Dutch word (e.g. "(informal)", "(separable verb)", "(used with de-words)"), but do not carry over notes that only make sense for Chinese speakers. If the natural English equivalent is spelled the same as the Dutch word (loanwords such as de tweet → "tweet", het prestige → "prestige", de blazer → "blazer"), use it; never replace a correct English word with a roundabout description just because it matches the Dutch.
- `collocations`: only if the input has them; same count and order. Each input item is a Dutch phrase followed by a Chinese gloss. Keep the Dutch phrase exactly as written, then write your own English translation of that Dutch phrase. Do not translate the Chinese part.
- Do NOT write example translations; they already exist.
- No Chinese characters anywhere in the output (also no Chinese punctuation such as ，；（）「」).
- Output must be valid JSON: one object containing every id from the input, no extra ids, double quotes, escape `"` inside strings.

All paths are relative to the repository root; run commands from there.

Process for each assigned file NAME:
1. Read `content/work/translate-en/rev-in/NAME`.
2. Write the result with the Write tool to `content/work/translate-en/rev-out/NAME`. Do not skip items.
3. Run `python3 content/work/translate-en/tr.py check-rev NAME`. If it reports problems, fix the output file and run the check again until it prints OK.

Do not read or modify any other files. When done, reply with one line per file: its name and OK or the remaining problems.
