# Alpha Health Centre III - Ultrasound Reporting System

Offline ultrasound scan (USS) reporting application. No internet required during normal operation.

## Folder structure

```
Alpha-USS-System/
  index.html
  css/style.css
  css/report.css
  js/app.js
  js/patient.js
  js/obstetric.js
  js/pelvic.js
  js/abdominal.js
  js/images.js
  js/preview.js
  js/pdf.js
  js/storage.js
  libraries/jspdf.umd.min.js
  libraries/jspdf.plugin.autotable.min.js
  assets/logo.png
  README.md
```

## How to run

1. Open the project folder in Visual Studio Code.
2. Install the "Live Server" extension.
3. Right-click `index.html` and choose "Open with Live Server".
4. The app opens in your browser.

No Node.js, no backend, no internet needed (libraries are stored locally).

## Browser compatibility and saved data

- Run the system with Live Server in a current Chromium-based Microsoft Edge or Chrome. Legacy Edge may not support the JavaScript features used by the app.
- After an update, hard-refresh the app with Ctrl+F5 if the page appears unchanged.
- Drafts and unfinished reports are stored in the browser profile's IndexedDB; settings use LocalStorage. Export or back up needed records before clearing or replacing browser profile data.

## Features

- Three examination modules: Obstetric (trimester-specific), Pelvic, Abdominal.
- The abdominal module provides structured organ-by-organ assessments, conditional fields, renal and measured lesion volumes, and male prostate measurements including prostate volume and post-void residual urine.
- All three examination PDFs place structured findings in compact side-by-side columns where appropriate, stacking sections vertically within columns; pelvic right and left kidney tables appear side by side, while wide obstetric anatomy and multiple-fetus tables remain full-width for readability.
- The pelvic module has independent female and male templates, repeatable ovarian and adnexal lesion records, side-specific adnexal assessment, endometrial dimensions, numeric bladder-mass and pelvic-collection dimensions, and dimension-based volumes; right and left adnexal and kidney tables render side by side.
- Linear measurements are stored canonically in millimetres and displayed in the selected unit. Ellipsoid volumes require three positive dimensions, use the 0.523 coefficient, and are labelled in the corresponding cubic unit (mm³, cm³, or in³); urine volumes remain in mL.
- Numeric measurement inputs accept non-negative decimals and sanitize pasted values; counts, scores, and descriptive fields retain their existing handling.
- Selecting an examination immediately switches the active module and report preview.
- Obstetric findings include fetal-weight and gestational-age margins, structured second/third-trimester anatomy, per-fetus presentation/lie/position, configurable shared or separate placentas, sac counts and per-sac amniotic-fluid assessments, cervix, and BPP in the live preview and generated PDF.
- Patient & examination details, clinical information.
- Editable ultrasound findings with structured-findings insertion.
- Up to 3 ultrasound images with individual resizing and descriptions.
- Editable conclusion and reporting clinician.
- Live A4 report preview.
- Save generated PDFs directly, with report footers and page numbers but without browser-added file URLs.
- Printed reports paginate at natural size, keep the conclusion and sign-off together, and include a footer on each page.
- Generated PDF filenames include the patient name, examination type, and examination date; obstetric reports also include the trimester.
- Draft save/open/edit/delete, JSON export/import, and automatic local restoration of the current unfinished examination.
- Settings for facility info and logo.
- A persistent global linear measurement preference (mm, cm, or inches) shared by obstetric, abdominal, and pelvic examination fields, previews, and PDFs. Linear values, including AFI, SDVP, and cervical measurements, are stored canonically in millimetres; fixed units such as g, mL, bpm, and Doppler indices are not converted.
- New examination fields that represent linear dimensions should use the shared helpers in `js/measurements.js` to store millimetres (`canonicalLinearValue` / `canonicalizeLinearText`) and format the selected unit (`formatLinearValue` / `displayCanonicalLinearText`).

## Data handling

All patient data stays on this computer. This is not a secure medical records system by itself.
Protect the computer with access controls, passwords, and regular backups.
