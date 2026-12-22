# Form 1040 Practice (Practical Math)

A self-grading page (`index.html`) where students fill out a 2026 Form 1040 (single filer) from a practice W-2 and 1099-INT. Open `index.html` in a browser. It's plain HTML with no build step, so it can be hosted on GitHub Pages (Settings → Pages → deploy from a branch, root folder).

It has three versions:

- **A**: a cashier with a simple refund.
- **B**: a warehouse worker who owes money. Their W-2 has Massachusetts state tax in box 17 as a distractor.
- **C**: a dental assistant with 401(k) money (so W-2 box 1 is lower than box 3/5) and backup withholding on the 1099-INT. They get a refund into a savings account.

Each line has three levels of 💡 hints. **Hint 1** names the form or tab to use. **Hint 2** names the box or line. **Hint 3** explains the answer and lights up the exact information on the document (or the 1040 lines to use). Before showing Hint 3, the page warns students that the line will then be worth only 80% of a point. The report shows how many hints each student used. A coach box tells students whether they get a refund or owe once lines 24 and 33 are filled in. The built-in Tax Table uses the 2026 brackets. **Check my work** grades every line. If a line's math is right but it uses a wrong number from an earlier line, it gets half credit. **Report** prints or saves a PDF score sheet.

Answers save in each student's own browser (localStorage). Nothing is sent to a server. All people, companies, SSNs, and bank numbers are fictional.

## Printable version (for students without a computer)

`print.html` builds a paper copy of **Version A**. Ready-made PDFs are in `printables/`:

- **Student packet** (9 pages): Your Info page with the bank check; the W-2 and 1099-INT; a Tax Table page; a 3-page Form 1040 with a "Refund or owe?" decision box; and hint pages with Hint 1 (which page) and Hint 2 (which box or line) for every item. Hint 3 is left off the paper version.
- **Teacher pack** (2 pages): a scoring guide and the answer key.

To rebuild the PDFs after a change, open `print.html` in a browser, choose a packet, and print to PDF on Letter paper at 100% scale. To print a different version, change `PRINT_VERSION` near the top of the script in `print.html`.

## Files

- `index.html`: the interactive, self-grading activity
- `print.html`: the printable packet and answer key
- `tax-data.js`: the three versions, 2026 tax numbers, form lines and hint text (shared by both pages)
- `forms.css`: the look of the practice W-2, 1099-INT, Info card and bank check (shared by both pages)
