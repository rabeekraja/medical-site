# Medical Study Site

## Project

Static MBBS study site served by GitHub Pages:
- Live URL: https://rabeekraja.github.io/medical-site/
- Repository: `rabeekraja/medical-site`
- Branch: `master`
- Root pages: `index.html`, `styles.css`, `app.js`

## Content Structure

- First Year Biochemistry: `pyq-data.js`, `book-data.js`
- Shared MCQ logic: `app.js`
- Study resources: `resources.js`
- First Year resource files: `files/`
- Second Year source papers: `SecondYearPYQ/`
- Extracted Second Year question bank: `secondyear-data.js`
- Downloadable collection: `SecondYearPYQ.zip`

## Running Locally

```bash
python3 -m http.server 4173
```

Open `http://127.0.0.1:4173/`.

## Validation

Check JavaScript before publishing:

```bash
node --check app.js
node --check resources.js
node --check secondyear-data.js
```

Verify the ZIP archive:

```bash
unzip -tq SecondYearPYQ.zip
```

## Publishing

GitHub Pages uses the `master` branch root.

```bash
git add <changed-files>
git diff --cached --stat
git commit -m "Describe the update"
git push origin master
```

GitHub Pages may take a few minutes to rebuild after push.

## Data Rules

- Keep `secondyear-data.js` generated data out of manual MCQ answer assumptions.
- The source Second Year papers do not consistently include answer keys.
- Clearly mark missing answer keys as unavailable; do not fabricate answers.
- Preserve subject names: Pathology, Microbiology, Pharmacology, Forensic Medicine.
- Written question sections are: Long essay, Short essay, and Short answer.
