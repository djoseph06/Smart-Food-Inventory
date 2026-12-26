# Smart Food Inventory

This high-fidelity web prototype helps students organise food, catch approaching expiry dates and avoid duplicate purchases. It refactors the original React project using the seven slides in `Technical_Functionality2.pptx` and the Smart Food Inventory Figma Make preview and visible history through Version 15.

## Run in VS Code

1. Unzip the download and open the `smart-food-inventory` folder in VS Code.
2. Use Node.js 20.19+, 22.12+ or a newer supported LTS release. Open the VS Code terminal and run:

   ```sh
   npm ci
   npm run dev
   ```

3. Open the local URL printed in the terminal. The development server stays on your computer by default.

Run `npm test` for the automated tests, `npm run build` for TypeScript validation and the production bundle, and `npm run preview` to open that bundle. Run `npm audit` and `npm audit --omit=dev` to recheck the dependency advisories. The lockfile pins the tested dependency versions.

## Prototype walkthrough

1. On **Home**, choose a count to filter Inventory. The fresh demo starts with three items due soon and one expired. Existing browser data takes precedence over the demo.
2. In **Add Food**, enter a new item or leftovers. Try **No expiry date / Unknown**, then find the item under **Undated**. Open details to change quantity or edit the recorded date. **Mark as opened** offers the chance to revise the date before saving.
3. Choose **Scan barcode**, tap **Scan with camera**, allow access and point your rear camera at a packaged food barcode. For typed lookup, try `3017620422003`. A successful lookup fills name, brand, category and pack size. Enter a recorded date from the pack or leave it unknown. A failed lookup can fall back to manual entry with the barcode retained. Successful lookups are cached in the current browser.
4. In **Shopping**, enter “semi skimmed milk”. The warning shows matching stock totals by unit and the earliest recorded date, when available. Try cancel and **Keep on list**.
5. Open **Notifications** using the Home bell. Set **Daily reminder time** to an earlier time today and click **Save time**. Dismiss the daily summary to hide it for the rest of the day. Items due tomorrow have recipe shortcuts and, when suitable, a freezing shortcut.
6. Open the Home freezing suggestion. Review the guidance and select **I’ve frozen this item**. Verify that its storage changes to Freezer and its date stays the same.
7. In **Recipes**, open a result and review available and missing ingredients. Select ingredients you used and update the inventory. The earliest eligible matching lot is used first.
8. Try the same journey with the keyboard. Tab navigation exposes a visible focus indicator, labels, and current-tab or current-filter state. Screen changes focus the page heading. Feedback and validation messages are announced where appropriate.

## Project structure

| Location                           | Responsibility                                                      |
| ---------------------------------- | ------------------------------------------------------------------- |
| `src/main.tsx` and `src/App.tsx`   | React entry point, navigation and shared state                      |
| `src/pages/` and `src/components/` | Screen interactions and reusable inventory and recipe cards         |
| `src/domain/`                      | Inventory rules, reminder calculations, recipe ranking and examples |
| `src/services/openFoodFacts.ts`    | Live product lookup, response handling and local cache              |
| `src/hooks/`                       | Browser storage and foreground clock updates                        |
| `src/style.css`                    | Responsive mobile layout, palette and accessible controls           |
| `tests/`                           | Date, duplicate, recipe, freezing, reminder and API behaviour       |

## Coursework implementation notes

- **Inventory and duplicates.** Records use the original storage keys and data shape, with optional brand and pack size fields. Recorded dates are compared on the local calendar, with a three-day Use Soon window and undated records sorted last. Duplicate checks respect word boundaries, support common plurals and product descriptors, and ignore expired lots. The matching remains heuristic.
- **Barcodes.** The barcode-number lookup is live via [Open Food Facts](https://openfoodfacts.github.io/openfoodfacts-server/api/). Camera scanning uses ZXing on-device and works on HTTPS or localhost with camera permission. The app sends the barcode number to Open Food Facts. Typed entry and the labelled sample scan remain available. Lookup can fail for network, service or data-coverage reasons. The pack date comes from the user.
- **Reminders.** The selected time drives a real foreground in-app summary. Opening the app later that day can show it, and tomorrow’s items have contextual actions. The browser tab must be available to show the reminder. Native phone notifications and alerts while the app is closed are outside this prototype.
- **Recipes.** Recipe examples are bundled locally and ranked by the number of Use Soon ingredients, followed by missing ingredients and the earliest matched urgent date. Expired and undated food is excluded, as described in the technical flow. Spoonacular is a planned service. The deduction is one inventory unit per checked ingredient, capped at available stock, with no recipe-to-inventory unit conversion.
- **Storage.** Inventory and preferences stay in local browser storage. Once the app is open, inventory and example recipes can be used without internet. A deployed offline cold start would require an app cache. There are no accounts or shared household sync. Clearing site data resets the demo.
- **Design fidelity.** The Figma Home preview and other primary screen flows were inspected. The browser implementation follows the observed layouts, colours, navigation and help, freezing and optional-date flows. The Figma device frame and simulated phone status bar are omitted. Labels and controls differ where needed for live lookup, accessible controls and the in-app schedule. Some spacing, typography and icon details are approximated. Pixel-level parity across every screen has not been verified.
