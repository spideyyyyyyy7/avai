# AVAI original bilingual PYQ import

**No question-paper PDF needs to be opened while answering.** New Daily Test and PYQ Bank use on-screen question text and A–D options. The Paper Sources page is for references, keys and imports, rather than new PDF-dependent tests.

## Import a permission-cleared question bank

1. Open **PYQ bank** and select the exam and year.
2. Select the paper ID and exact printed booklet series, then download its JSON template.
3. Supply each original question and its four options in printed order, in Tamil and English. Preserve the exact source-language wording; mark `languageSource: "translated"` if one language is a translation, rather than claiming it is an official bilingual booklet. Use `"official-bilingual"` only if both texts are from the commission's booklet. Add a question number, topic ID and Easy / Hard / Advanced label. An explanation is optional and must be bilingual if supplied.
4. Confirm you may use the text and have checked booklet/order and language. Import the JSON. The app looks up all accepted A–D options from the exact official final-key set. Do **not** supply your own answer; if an optional zero-based answer is supplied it must agree with the official final key.
5. Start PYQ Bank practice (up to 20), select **Original PYQs only** in Daily Test (10/20/50 if sufficient categorized questions), or select the default **Mixed** mode to include about 20% imported originals among on-screen practice. Every mixed 20-question test still has 8 Easy, 8 Hard and 4 Advanced questions.

Unknown paper and series, missing bilingual text, invalid topic or difficulty, duplicate question numbers and inconsistent answers are rejected. ALL/fully cancelled questions and keys with no A–D answer are excluded; multiple final-key answers are accepted. E/Answer not known is treated as X/skip. Option order is preserved. Importer checks metadata against the final key; it cannot independently verify that a supplied transcript matches a PDF. Difficulty, topic and translation classifications are supplied by the importer, not assigned by the commissions. Diagrams, five-option and descriptive questions are not supported by this text-only version.

The blank template is intentionally not a completed question. It lists topic IDs and allowed values. Multiple papers can be imported in separate files or one batch. One booklet series per paper version prevents duplicate series imports. Different language forms can nevertheless contain the same underlying questions; curate duplicate text when preparing the dataset.

## Storage and deployment

Local JSON imports remain in the browser's site storage (combined 4 MB cap; actual storage quota may be lower) and are not uploaded to Firebase automatically. Export the imported bank separately so it can be re-imported on another browser/device or after clearing data. The history backup does not include original question-bank text. History can sync after Firebase setup, but matching local imports are needed to review full original question text on each device.

For sharing with your friend across devices, only after permission and transcription review, place the same validated dataset in `public/original-question-data.js` as `window.AVAI_ORIGINAL_QUESTION_DATA = <your JSON>;`, then redeploy. This will be served publicly, so do not bundle restricted or confidential content. The legacy `public/pyq-bank.js` contains separately labelled adapted practice questions, not verbatim PYQs. Previous unverified v1 imports are not eligible for the original bank.

A final key alone is not a question bank. No missing original text, missing years, paper editions or unofficial Tamil translations are invented. If the archive lacks a matching final key, obtain the official final key and have the archive updated first.

Official archives:
- https://www.upsc.gov.in/exam-documents/question-papers/
- https://www.upsc.gov.in/exam-documents/answer-keys/
- https://www.tnpsc.gov.in/english/previous-questions.html
- https://tnpsc.gov.in/english/answerkeys.aspx
