# Form 1040 Practice (Practical Math)

A self-grading page where students fill out a 2026 Form 1040 (single filer) from a practice W-2 and 1099-INT. Open `index.html` in a browser. It's plain HTML with no build step, so it can be hosted on GitHub Pages (Settings → Pages → deploy from a branch, root folder).

It has three versions:

- **A**: a cashier with a simple refund.
- **B**: a warehouse worker who owes money. Their W-2 has Massachusetts state tax in box 17 as a distractor.
- **C**: a dental assistant with 401(k) money (so W-2 box 1 is lower than box 3/5) and backup withholding on the 1099-INT. They get a refund into a savings account.

Each line has a 💡 hint that lights up the right box on the source document. A coach box tells students whether they get a refund or owe once lines 24 and 33 are filled in. The built-in Tax Table uses the 2026 brackets. **Check my work** grades every line. If a line's math is right but it uses a wrong number from an earlier line, it gets half credit. **Report** prints or saves a PDF score sheet.

Answers save in each student's own browser (localStorage). Nothing is sent to a server. All people, companies, SSNs, and bank numbers are fictional.
