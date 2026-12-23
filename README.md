# Maestro Ad Copy Check

Check a batch of LinkedIn single-image ad drafts before you upload them. Export the drafts as one CSV and run the batch check. For a single ad, open the checker in a browser. Both use the same rules and run on your computer.

## Make a single-image ad

Use the [LinkedIn ad templates](https://timkeeeeeen.github.io/maestro-ad-copy-check/) to try the same message in landscape, square and portrait. The editor works locally in your browser. Download a PNG to check the crop in the feed or take an SVG into Figma. The headline on the image is separate from the headline field in your CSV.

To run the editor offline, download the [full source](https://github.com/timkeeeeeen/maestro-ad-copy-check) and open `docs/index.html` from the downloaded project. Keep the stylesheet and script in the same folder.

## Check a CSV

Use Node.js 22 or newer. The checker has no runtime dependencies. From a [source checkout](https://github.com/timkeeeeeen/maestro-ad-copy-check), run the sample and tests with these commands.

```sh
node cli.cjs examples.csv
npm test
```

For a reusable command, run `npm pack --ignore-scripts` in the checkout. Copy the resulting archive to a new folder for the checker. In that folder, add a copy of your `drafts.csv` file and run the following commands.

```sh
npm install --prefix . --offline --no-save --ignore-scripts --no-audit --no-fund ./maestrogtm-ad-copy-check-0.1.0.tgz
npx --prefix . --offline maestro-ad-copy-check drafts.csv
```

Use `-` in place of the filename to read from standard input. For example, a spreadsheet export can feed directly into a check before upload.

```sh
printf 'intro,headline\nSee the campaign results,Read the report\n' | npx --prefix . --offline maestro-ad-copy-check -
```

Save your own UTF-8 CSV with an `intro` column and a `headline` column. Give any additional columns unique names. Put commas and line breaks inside double quotes. The [example file](https://github.com/timkeeeeeen/maestro-ad-copy-check/blob/main/examples.csv) shows how to quote a phrase within a field.

From the source checkout, use `node cli.cjs drafts.csv`. The report gives each field a character count and a status. Row 2 is the first draft. A quoted field with a line break still belongs to one row. The report omits the ad text.

| Status | What to do |
| --- | --- |
| ok | Review the layout and the offer. Both can still affect readability. |
| warn | Move the offer earlier or trim the copy. The text may get cut off in the feed. |
| stop | Check the character or emoji limit before uploading. |
| empty | Fill in the missing field. |

The command exits with 0 if every field is within target, 1 if any draft needs attention, and 2 if the input is invalid.

## Check one draft

[Get the Chrome preview and read the privacy notice](https://timkeeeeeen.github.io/maestro-ad-copy-check/chrome.html). The extension checks your draft on this device. It never saves or sends the text. On each open, you can agree to the local check or cancel before typing. Keep a separate copy of your draft.

To try the preview without installing it, open `popup.html` from the extracted ZIP in a recent version of Chrome. For the toolbar version, follow the installation steps on the preview page. Version 0.1.2 adds the consent prompt and retains the Clear fix from 0.1.1. If you still use 0.1.0, close its popup before sharing your screen.

To test Clear with Playwright and desktop Chrome installed, run `node clear.browser.cjs`. The test fills both fields, clears them and checks that Undo and Redo leave them blank over three rounds.

The extension requests no permissions. It does not save drafts, read tabs or upload text. The optional [Maestro LinkedIn mockup](https://maestrogtm.com/linkedin-ad-mockup/) opens in a separate tab without your draft. Paste the copy there to check the layout alongside your image.

## How to read the counts

[LinkedIn's single-image ad specifications](https://www.linkedin.com/help/lms/answer/a426534/) recommend 150 characters for the introduction and 70 for the headline to reduce truncation. The maximums are 3,000 and 200 respectively. LinkedIn allows up to 10 emoji in the introduction.

For carousel, video or document ads, [check the limits for your format](https://maestrogtm.com/linkedin-ad-specs/#linkedin-ad-text-recommendations-and-limits) instead of applying the single-image thresholds.

This checker estimates visible characters using Unicode grapheme clusters. It counts the URL you typed. LinkedIn may shorten that URL, count some emoji differently or show less text on a smaller screen. Review the final version in Campaign Manager.

For a [worked example or a question](https://github.com/timkeeeeeen/maestro-ad-copy-check/discussions), use fictional copy and omit customer details.
