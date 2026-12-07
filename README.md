# CompareCars

**Compare any new car sold in Canada, side by side.** Prices are in CAD, fuel use is in L/100 km, and the whole app works in English and French. It costs nothing to run.

![CompareCars screenshots](docs/screenshots/banner.png)

> **▶ Try the live web demo: [patelshiv1524.github.io/CompareCars](https://patelshiv1524.github.io/CompareCars/)**. The demo is the same app running in a browser. Some phone-only features, such as the VIN camera scanner and vibration, only work in the iPhone app.

---

## What it does

| | |
|---|---|
| **Compare 2 or 3 cars** | Every spec side by side, a quick verdict ("cheaper to run", "longer range"…), a head-to-head score, and "show differences only". |
| **856 cars, 44 brands** | All 2026 models from Natural Resources Canada's official fuel-consumption data: gas, hybrid, plug-in hybrid and electric. |
| **Canadian prices** | Starting MSRP in CAD for the most popular trims. |
| **Payments** | Finance and lease estimates with your province's sales tax. |
| **Cost to own** | Fuel or charging, maintenance, and fees over 5 years, based on how far you drive and your local energy prices. |
| **EV rebates** | Federal (EVAP) and provincial rebates (Quebec, Manitoba), with official links. |
| **Safety and recalls** | US NHTSA crash-test stars and Transport Canada recalls. |
| **EV road-trip check** | 14 classic Canadian trips. Shows how many charging stops you'd need, including in winter. |
| **Nearest dealer** | Finds the closest dealer for that brand using free OpenStreetMap data. |
| **Find my car quiz** | 6 questions, then your 3 best matches. |
| **VIN lookup** | Type or scan a VIN at the dealer to see what car it is. |
| **Saved and recent cars** | Kept on your phone. No account needed. |
| **Share** | Turn any comparison into an image to send to friends. |
| **English and French** | Follows your phone's language. You can switch it in Settings. |

More screenshots:

<p>
  <img src="docs/screenshots/car-costs.png" width="200" alt="Costs tab" />
  <img src="docs/screenshots/quiz.png" width="200" alt="Find my car quiz" />
  <img src="docs/screenshots/brands.png" width="200" alt="Brands" />
</p>

## Run it yourself

You need [Node.js](https://nodejs.org) 20 or newer, and the free **Expo Go** app on your phone.

```bash
npm install
npx expo start
```

Then scan the QR code with your iPhone camera, or with Expo Go on Android.

Optional free keys go in a `.env.local` file. Copy `.env.example` to get started:

| Key | What it adds | Where to get it |
|---|---|---|
| `EXPO_PUBLIC_OPENCHARGEMAP_KEY` | Real fast chargers on the EV road-trip check | [openchargemap.org](https://openchargemap.org) (free) |
| `EXPO_PUBLIC_SENTRY_DSN` | Crash reports from real builds | [sentry.io](https://sentry.io) (free plan) |

The app works fully without either key.

### Useful commands

```bash
npx tsc --noEmit                 # type check
npm run import-cars              # refresh the car list from NRCan
npx expo export --platform web   # build the web demo
```

## How it's built

- **Expo SDK 58**, **React Native 0.88**, **TypeScript**, **Expo Router** (file-based screens in `src/app`)
- The car data is bundled inside the app, so browsing and comparing work offline.
- There's no server and no account. Settings and saved cars stay on the phone (AsyncStorage).
- Live lookups (safety, recalls, dealers, VIN, chargers) go straight to free public services.
- A GitHub Action refreshes the car data once a month and opens a pull request for review.

The full spec is in **[docs/SPEC.md](docs/SPEC.md)**: requirements, every feature, data sources, design and privacy.

## Data sources and credits

- Car specs: [Natural Resources Canada, Fuel Consumption Ratings](https://open.canada.ca/data/en/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64), under the Open Government Licence – Canada
- Recalls: [Transport Canada Motor Vehicle Safety Recalls Database](https://tc.canada.ca/en/road-transportation/motor-vehicle-safety/motor-vehicle-safety-recalls-database)
- Crash tests and VIN decoding: [US NHTSA](https://www.nhtsa.gov/nhtsa-datasets-and-apis) public APIs
- Dealers: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- Car photos: Wikimedia Commons, credited in the app on each car page
- Chargers: [Open Charge Map](https://openchargemap.org)

Prices, costs and rebates are **estimates** to help you shop. Always confirm with the dealer and the official program.

## License

[MIT](LICENSE) © 2026 CompareCars - By Shiv Patel
