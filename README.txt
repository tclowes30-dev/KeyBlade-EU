KEYBLADE EU — ADMIN STARTER
===========================

Files in this package:
- admin.html
- admin.css
- admin.js

INSTALL
1. Make a backup of your current GitHub repository first.
2. Upload these three files into the ROOT of the KeyBlade-EU repository (same level as index.html).
3. Confirm data.js, chips.js and extras.js are also in that root folder.
4. Open: https://tclowes30-dev.github.io/KeyBlade-EU/admin.html

WHAT IT DOES
- Loads your current BRANDS, BLADES, CHIPS and EXTRAS data.
- Lets you add/edit/delete makes, models, generations/variants and blade profiles.
- Lets you edit chip, remote-frequency and OEM fields for existing variants.
- Exports replacement data.js, chips.js and extras.js plus a JSON backup.

IMPORTANT LIMITATIONS
This is a first-stage browser-side admin tool. Edits remain in the browser until exported.
It has NO login and is NOT a secure online publishing system. Do not put sensitive information
or private credentials in it, and do not treat it as a private admin page. Do not replace the
live database until you have checked the export and kept a backup. The next stage is to add
authenticated publishing/storage so updates can be distributed safely to app users.

DATA FORMAT
Generation rows use [generation, years, blade profile(s), key type, verify flag].
Chip and extras records are keyed by Make|Model|Generation.
