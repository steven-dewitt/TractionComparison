# Traction Rig Test Comparison

A browser version of `Traction_Comparison.xlsm`. It shows the same comparison as the
workbook's **Comparisons** sheet (test details, the five charts and the sortable test
list) without Excel, macros or any other software.

The workbook stays the place where test data lives. The page reads its `tstdata`
sheet directly, so you keep adding tests there exactly as before.

## Using it

1. Copy `Traction_Comparison.html` anywhere: your desktop, a shared drive, or an email
   attachment. It's a single file with no external libraries and needs no internet
   connection.
2. Double-click it. It opens in Chrome, Edge, Firefox or Safari (any recent version).
3. Click **Open data file…** (or drag the file onto the page) and choose
   `Traction_Comparison.xlsm`, or a CSV with the same columns as `tstdata`. The file is
   read inside the browser and **never uploaded anywhere**.
4. Pick tests:
   * Click a slot (*Test 1* to *Test 5*) or its **▾** to drop down the full list of tests,
     with each test's grade, base material, impregnants and motor, then click one. Typing
     narrows the list (a test number, or a grade such as `T959`). The arrow keys and **Enter**
     work too, and **Esc** closes the list. You can also type a full test number and press
     **Enter**, the same as the *Select Data* cells; or
   * Click a test in the **Test list** on the right to put it in the highlighted slot.
     Click it again to take it out.
   * **+ Add test** adds slots, up to 8 tests.
5. Sort the test list with the **TEST, GRADE, BASE MATERIAL, IMPREG 1, IMPREG 2, LSO**
   buttons. Click the same button again to reverse the order. The filter box narrows the
   list (for example `T959`, `42D` or `GE752`).
6. **Print / PDF** prints the comparison (landscape). **⬇ CSV** saves every recorded value
   for the selected tests.

The selected tests are kept in the page address (`…html#tests=19-24,19-30`), so a
bookmark reopens the same comparison.

## Keeping the data: load the workbook only when it changes

The page keeps the last data it loaded, so it opens ready to go. There are three ways it does
this; the newest data among them is always the one shown.

1. **The workbook is remembered (Edge and Chrome).** After you pick the workbook with
   **Open data file…**, the page remembers the file itself. Each time you open the page, and
   each time you come back to it (for example after saving the workbook in Excel), it checks
   the workbook and reloads it if it has been saved since. A yellow bar says when that
   happens. The status line under the title shows *updates automatically* while this works.
   * After the browser has been closed, it may ask once for permission to read the file
     again. The button then reads **↻ Check Traction_Comparison.xlsm**: click it and choose
     *Allow on every visit* if offered. Until then, the last loaded data is shown.
   * If the workbook is moved or renamed, the page says so. Use **Open data file…** to pick it again.
   * **↻ Reload Traction_Comparison.xlsm** re-reads it on demand.
2. **The data is remembered in the browser** on that computer (any browser).
3. **⬇ Page with data** saves a copy of the page (`Traction_Comparison_with_data.html`) with
   all the test data built in. It opens ready to use on any computer and in any browser,
   without the workbook. Use this if the page forgets its data each time you close the
   browser (some company browser settings clear stored data), or to give colleagues a copy.
   Put it where people open the page, for example replacing the copy on the shared drive.
   After the workbook changes, load it into the page and save a new copy. If someone loads
   a newer workbook into that copy, the newer data is used.

**Forget saved data** (under the test list) clears what this browser remembers. A copy
with built-in data keeps showing its own data.

## What it shows

| Workbook | Browser version |
|---|---|
| Grade, LSO No, Traction Motor, General Comments | *Test details* table. **All recorded values** expands to every `tstdata` column. |
| Average Incremental Brush Life | Same chart: Low / Mid / High Speed, Miles Per 1/8 Inch |
| Maximum Brush Temperature (GE Only) | Same chart, Temperature (°C). EMD tests show *n/a*. |
| 500 KW Black Band Width | Same chart, Amps (2 decimals) |
| Speed Weighted Average Brush Life | Same chart, Miles Per 1/8 Inch |
| Coast Down Time From High Speed | Same chart, Seconds |
| Sort macros (`SortByTest`, `SortByGrade`, …) | Sort buttons above the test list |

Each test keeps its own colour in every chart. Hover over a bar to see the test, grade
and value. Values that are blank or text in the workbook (`NA`, a space, `#N/A`) show as
*n/a* instead of a zero-height bar.

### Differences from the workbook

* **Low-speed brush life for Test 4 and Test 5.** In the workbook, the hidden *Control*
  sheet's cells `J5` and `K5` point at `W6` and `X6` (Test 3's mid- and high-speed life)
  instead of `V7` and `V8`. So the *Average Incremental Brush Life* chart shows the wrong
  low-speed bar for the 4th and 5th tests. The browser version uses each test's own value.
* **Duplicate test numbers.** `VLOOKUP` only ever finds the first row with a test number.
  If a number appears twice in `tstdata` (19-20 does today), the second run is listed as
  `19-20 (2)` so either can be compared, and a note says so.
* **Sorting** puts numbers in numeric order (`15-2, 15-3 … 15-10`), where Excel sorts
  them as text (`15-10 … 15-2`), and always lists blanks last.

## Developer notes

This repository is public, so `.gitignore` keeps workbooks, CSV exports and
`*_with_data*.html` copies out of it. Don't commit real test data. In
`Traction_Comparison.html`, the `<script id="builtInData">` element must stay empty.

The checks run the page in headless Chromium against made-up workbooks:

```bash
python tests/make_sample.py /tmp/sample.xlsx
```

```bash
python tests/make_sample.py /tmp/extra.xlsx --extra
```

```bash
node tests/check.cjs /tmp/sample.xlsx
```

```bash
node tests/persist.cjs /tmp/sample.xlsx /tmp/extra.xlsx
```

`check.cjs` covers the comparison itself. `persist.cjs` covers the built-in data copy and the
automatic reload of a changed workbook (with a stand-in for the browser's file picker,
which can't be driven headless). They need Python with `openpyxl`, and Node with `playwright`.
