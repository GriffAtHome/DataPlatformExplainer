# Foundry, C3 AI and Databricks: an interactive explainer

A single-page interactive explainer comparing Palantir Foundry, C3 AI and Databricks: where each one is strongest, how they overlap, and what each does with the same data.

## What's inside

- **Explainer.** A stage-by-stage view of where each platform does the most on its own, from raw data to a packaged app. It also covers three mental models, what "ontology" means on each platform, a vocabulary map and an overlap diagram.
- **Two narrated animations.**
  - One sensor reading travelling through all three platforms.
  - "Read, act, build": what each platform's ontology actually does.
- **Simulated practice lab.** Three sample datasets, each a natural fit for one platform:
  - Fleet failure prediction (C3 AI)
  - Storm supply response (Foundry)
  - County crop yield forecasting (Databricks)

  You can run every platform against every dataset, step by step, with outputs computed live from the sample data.
- **Decision helper,** plus federal authorization and vendor notes as of December 2026, with sources.

## Run it locally

No build step and no dependencies. Serve the folder and open it in a browser:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` straight from disk also works in most browsers. Audio playback starts only after a click.

## Files

| Path | What it is |
|---|---|
| `index.html` | Page layout, styles and static content |
| `app.js` | Sample data, simulations, animations and narration player |
| `audio/flow-1..8.mp3` | Narration for "Watch one reading travel through all three" |
| `audio/onto-1..5.mp3` | Narration for "Read, act, build" |

## Notes

- All datasets, product screens, table and object names, and code samples are **simulated and illustrative**. They are not vendor output.
- Fit scores, "how close" percentages and time-to-value ranges are judgment calls, not benchmarks.
- Product and vendor facts are as of December 16, 2026. Sources are listed at the bottom of the page.
- Narration was generated with ElevenLabs (voice: "Professor Helen – Warm Educator") on a plan that includes a commercial license.
