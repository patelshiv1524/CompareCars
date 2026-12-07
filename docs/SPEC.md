# CompareCars: Product and Technical Spec

_Last updated: December 2026 · Version 1.0.0_

## 1. Summary

CompareCars is an iPhone-first app, also running on Android and the web, that helps Canadians choose a new car. You pick two or three cars and see every spec side by side, with Canadian prices, payments, the real cost to own, EV rebates, safety ratings, recalls and the nearest dealer. The app works in English and French and costs nothing to run.

## 2. Goals and requirements

### 2.1 Product requirements

| # | Requirement | How it's met |
|---|---|---|
| R1 | Cover the new cars actually sold in Canada | 856 model-year 2026 cars from 44 brands, imported from Natural Resources Canada (NRCan) |
| R2 | Canadian units and money | Prices in CAD, fuel in L/100 km, EV range in km, electricity in kWh/100 km |
| R3 | English and French | Every screen, button and spec value is translated (346 text strings). Follows the phone's language, with a switch in Settings |
| R4 | Compare cars side by side | 2-car and 3-car comparisons, a winner on each spec, a quick verdict and "show differences only" |
| R5 | Help with money decisions | Finance and lease calculator, 5-year cost to own, and EV rebates by province |
| R6 | Help with safety | NHTSA crash-test stars and Transport Canada recalls for each car |
| R7 | Help people who don't know what they want | A "Find my car" quiz and browsing by brand or body type |
| R8 | Help at the dealership | Nearest dealer for the brand, and a VIN lookup with a camera scanner |
| R9 | Easy to share | A comparison image you can share with one tap |
| R10 | Works for EV shoppers | Range, charging cost, rebates and an EV road-trip planner for Canadian winters |

### 2.2 Constraints

| # | Constraint | How it's met |
|---|---|---|
| C1 | **No running costs**: no paid APIs or servers | Car data is bundled in the app. Live lookups use only free public services (NHTSA, Transport Canada, OpenStreetMap, Open Charge Map's free tier) |
| C2 | **No account needed** | Favourites, recent cars and settings are saved on the phone only |
| C3 | **Privacy** | No tracking or ads. Location is used only to find a dealer, and the camera only to scan a VIN |
| C4 | **Keep the data fresh** | A monthly GitHub Action re-imports NRCan data and opens a pull request |
| C5 | **Honest numbers** | Prices, costs and rebates are labelled as estimates, each with a "checked on" date and a link to the source |

## 3. Features

### 3.1 Home
- Pick slot A and slot B, plus an optional slot C, then tap **Compare**.
- Popular comparisons, for example RAV4 vs CR-V or Model Y vs Tucson.
- Tool cards: Find my car, VIN lookup, Saved cars and Brands.
- Recently viewed cars, a brand carousel and body-type shortcuts.

### 3.2 Browse
- Search by make, model or year.
- Filter chips for brand and body type (SUV, car, pickup, electric…).
- Each row shows a photo, trim, starting price and a quick **+ Compare** button.

### 3.3 Car page
- A large photo header that moves slower than the page as you scroll and stretches when you pull down.
- Key-spec chips (power, fuel use or range, CO₂, seats, drivetrain) and an **Add to comparison** button.
- Four tabs:
  - **Overview:** every spec, grouped (engine, fuel economy, electric, emissions, dimensions…), plus the EV road-trip check for electric cars.
  - **Costs:** payment calculator, 5-year cost to own, and rebates.
  - **Safety:** crash-test stars and recalls.
  - **Dealer:** the nearest dealer for that brand.
- Heart button to save the car.

### 3.4 Comparison
- Side-by-side spec table, with a bar showing the better value on each spec.
- **Quick verdict** badges: lower price, cheaper to run, cheaper over 5 years, longer range, more efficient, cleaner, more powerful. Also an overall pick.
- A head-to-head score and a "show differences only" switch.
- **3-car mode**, which shows the number of wins per car.
- **Share** creates an image of the comparison.

### 3.5 Money tools
- **Payments:** finance or lease, down payment, rate, term, residual and provincial sales tax. Shows monthly and bi-weekly amounts.
- **Cost to own:** km per year (10,000–30,000), your energy prices (defaults: regular $1.50/L, premium $1.75/L, diesel $2.29/L, electricity $0.17/kWh), and maintenance by powertrain. Gives the 5-year total and cents per km. For plug-in hybrids it estimates the share of electric driving.
- **Rebates** (checked 2026-12-05):
  - Federal EVAP: $5,000 for battery-electric, $2,500 for plug-in hybrid. Has a price cap and rules on where the car is built.
  - Quebec Roulez vert.
  - Manitoba EV rebate.

### 3.6 Safety
- **Crash tests:** US NHTSA 5-Star Safety Ratings (overall, front, side, rollover). Car names are matched to NHTSA's names automatically, which works for 651 of 727 tested models.
- **Recalls:** the Transport Canada recall database, showing the latest recalls with the system affected and the date.

### 3.7 EV road trip
- 14 classic Canadian trips, for example Toronto→Montréal and Calgary→Banff.
- Estimates charging stops in summer and winter (70% range in winter, 90% on the highway, about 30 minutes per stop).
- Lists real fast chargers along the way when an Open Charge Map key is set. Otherwise it links to a map search.

### 3.8 Nearest dealer
- Uses your location or a postal code.
- Searches OpenStreetMap for dealers of that brand within 50 km, with backup servers.
- Shows the distance, address, phone, website, directions and a link to Google reviews.

### 3.9 Find my car quiz
- Six questions: budget, people, driving, energy, style and AWD.
- Scores every car and shows the top 3 different models, with the reasons each one matched.

### 3.10 VIN lookup
- Type a VIN or scan its barcode with the camera.
- Decodes it with NHTSA vPIC and shows similar cars in the app.

### 3.11 Saved, recent and settings
- Favourites, with a count badge on the tab.
- The 12 most recently viewed cars.
- Settings for language and province (used for tax and rebates).

### 3.12 Look and feel
- Native iOS bottom tab bar, with large-title headers.
- Light and dark mode.
- Grey placeholder shapes while content loads.
- Light vibration when you save a car or add one to compare.
- Animated splash screen.
- Apple SF Symbols on iPhone, with matching Material icons on Android and web.

## 4. Data sources

| Data | Source | Licence / terms | How it's used |
|---|---|---|---|
| Specs, fuel use, CO₂, EV range | [NRCan Fuel Consumption Ratings](https://open.canada.ca/data/en/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64) | Open Government Licence – Canada | Bundled (`npm run import-cars`) |
| Starting prices | Manufacturer and AutoTrader.ca listings, checked 2026-12-04 | Facts, with a source link per car | Bundled (`prices.ts`) |
| Photos | Wikimedia Commons | Various CC licences, credited per car | Loaded and cached |
| Crash tests | NHTSA SafetyRatings API | US public domain | Live |
| VIN decode | NHTSA vPIC API | US public domain | Live |
| Recalls | Transport Canada Recall Database API | Open Government Licence – Canada | Live |
| Dealers | OpenStreetMap via Overpass, with Photon as a backup | ODbL, credited in the app | Live |
| Chargers | Open Charge Map | CC BY 4.0, free key | Live (optional) |

## 5. Technical design

### 5.1 Stack
- Expo SDK 58, React Native 0.88, React 19, TypeScript 6.
- Expo Router, with file-based routes in `src/app`.
- Libraries: Reanimated 4, expo-image, expo-location, expo-camera, expo-haptics, expo-localization, AsyncStorage, react-native-view-shot, expo-sharing, and Sentry (optional).

### 5.2 Folder layout

```
src/
  app/                 Screens (Expo Router)
    (tabs)/            Home, Browse, Saved, Settings (bottom tab bar)
    car/[id].tsx       Car page
    compare.tsx        2 or 3 car comparison
    quiz.tsx, vin.tsx, brands.tsx, select.tsx
  components/          Cards and UI pieces (cost-card, safety-card, dealer-card, …)
    ui/                Basic building blocks (button, card, chip, icon, skeleton)
  features/            Logic with no UI, easy to test
    cars/              Car data, prices, photos, spec definitions
    compare/           Comparison maths, verdict, selection state
    ownership/         Cost to own
    finance/           Payment calculator
    rebates/           EV rebate rules
    safety/            NHTSA and Transport Canada lookups, model-name matching
    dealers/           OpenStreetMap dealer search
    trips/             EV road trips and chargers
    quiz/              Quiz scoring
    prefs/             Saved settings, favourites, recent cars
  i18n/                English and French text, number and money formats
scripts/import-cars.mjs  Builds the car list from NRCan CSV files
```

### 5.3 Key decisions
- **Bundled data instead of a server.** It costs nothing, works offline and opens fast. The trade-off is that new data needs an app update. EAS Update can push that without going through the App Store.
- **On-device storage instead of accounts.** Simpler, more private, and Apple's account-deletion rules don't apply. Optional sign-in can be added later for syncing between devices.
- **OpenStreetMap instead of Google Places**, to keep the app free. Dealer coverage depends on OpenStreetMap volunteers, so there's a Google Maps search button as a backup.
- **Every number has a source and a date.** This keeps the estimates honest, and the rules are easy to update in one file each.

### 5.4 Quality checks
- TypeScript strict type check: `npx tsc --noEmit`
- Translation check: every key exists in both English and French
- iOS and web production builds: `npx expo export`

## 6. Privacy

- No account, no ads, no tracking and no analytics.
- **Location:** only when you tap "Find nearest dealer". Sent only to OpenStreetMap's search servers and never stored.
- **Camera:** only while scanning a VIN. Images stay on the phone.
- **Saved data:** favourites, recent cars and settings stay on the phone.
- **Crash reports** (optional, Sentry): only from real builds, and with no personal data.

## 7. Release plan

1. Apple Developer Program ($99 USD a year, the only cost).
2. `eas build -p ios`, then `eas submit -p ios`.
3. App Store listing: "CompareCars: Canada Car Prices", subtitle "Compare specs, costs & safety", category Utilities or Reference, rated 4+.
4. A privacy policy page, such as on GitHub Pages.
5. Fixes after launch go out with EAS Update.

## 8. What's next

- Optional sign-in (Sign in with Apple) to sync favourites and get price-drop or recall alerts.
- A "share my saved list" button.
- Used-car values and insurance estimates.
- More provinces' rebates as programs change.
- Owner reviews.
