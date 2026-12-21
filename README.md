# SRM.sh

An original single-player driving game and systems administration CTF. Complete three simulated incidents across Port Meridian and watch the supplied CTFd artwork reveal the final score. The third flag automatically opens the copied site in 3.2 seconds, or 0.85 seconds with reduced motion. No terminal commands run on any host.

## Play locally

On Windows with Python 3.10 or newer, double-click **Play.cmd**. On other systems run `python3 preview.py` from the repository root. Visit [the local game](http://127.0.0.1:8795/) and keep the server window open. Opening the HTML directly from disk will prevent module and model loading.

- Steer left or right with A/D, arrow keys or the on-screen buttons. The car moves forward automatically. Each of the three 7.5-second legs offers three bonus gates.
- Read the logs at each checkpoint and enter the result in the displayed format. The target is about 32 seconds per incident plus 22.5 seconds of driving. Overtime is allowed. Timings vary by player.
- Ask Relay for clues. A full solution marks the run assisted. Chat, settings and hidden tabs suspend the clock. After the automatic handoff, use the original website navigation.
- Sound starts muted. The sliders button offers reduced motion and a restart. Reduced motion and unavailable WebGL skip the driving legs. All flags remain playable.
- This is an open-source, client-side game. Answers and the public destination are visible to visitors who inspect the files. Completion is a gameplay rule, not access control.

## GitHub Pages

The source ZIP includes hidden files such as `.github/workflows/pages.yml`. Extract it first if needed. The source folder and ZIP include the supplied public CV, portrait, profile, contact details and archive. Review them before publishing. The CMS, login information and databases are excluded.

1. Create an empty GitHub repository. From the project directory use the following commands, substituting your own URL. Skip initialization if already inside the supplied local repository.

```sh
git init -b main
git add .
git commit -m "Build SRM.sh and portfolio handoff"
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
```

2. In **Settings → Pages → Build and deployment**, select **GitHub Actions**. In **Actions**, run **SRM.sh Pages** on main or retry the initial run. Subsequent pushes to main publish automatically. See [GitHub's Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
3. Open the deployment URL shown in the job. No model API key, backend or npm install is required for deployment. The workflow runs `python3 build.py` and publishes only `dist/`. Do not select the entire source directory as the Pages site.

## Walkthrough and verification

[Read the solution guide](WRITEUP.md) or [open the PDF](SRM.sh-Writeup.pdf). Both contain spoilers. They stay in the source package and are excluded from the static Pages site.

After deployment, open the repository Pages URL, confirm the heading reads SRM.sh and complete all three terminals. Check that the last solution automatically opens the portfolio under the same repository path. Follow Archive and return via the site logo. Use a new browser tab to restart the game.

The local folder named Website is a complete private backup of the supplied application and is ignored by Git. Never upload that folder, its databases or its login notes. Use the SRM.sh-GitHub.zip contents for GitHub. The prebuilt SRM.sh-Static.zip is for a static host that serves the extracted files directly.

## Contents

- `game/` contains the game, original artwork, local model, WebGL scene, styles and fonts. Edit puzzles in `cases.js`, the car and city in `drive.js`, and guidance in `relay.js`.
- `destination/` preserves the public site snapshot from Final-website/Website/site. Leave it unchanged to retain the supplied site. The build process rewrites only root-based href and src paths in the generated HTML under `dist/portfolio/` so repository subpaths work. Refresh the snapshot from the original public site to include later CMS publications.
- `dist/` is generated. The separate static ZIP contains its contents for ordinary static hosting.
- `tests/smoke.cjs` runs a real browser through a project subpath. After building, install Playwright for testing only with `npm install --no-save playwright` and `npx playwright install chromium`, then run `node tests/smoke.cjs`. Set PW_CHANNEL to msedge to test an installed Edge browser. Screenshots are saved in checks.

## AI and credits

Relay is a local intent and retrieval assistant. Opening chat loads [Xenova/all-MiniLM-L6-v2](https://huggingface.co/Xenova/all-MiniLM-L6-v2) and [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.22.0. The first AI load is about 34 MB before compression. WordPiece tokenization, mean pooling and cosine similarity select from mission-specific guidance. Common commands and hints also work without inference. No chat text is sent to an external service. Relay does not generate open-ended answers.

The CTFd image is supplied by the owner and used for the plain main menu and completion screen. The original illustrated game assets were generated for this project. The city and vehicle are rendered with Three.js 0.180.0. Fontsource provides Barlow Condensed and IBM Plex Mono. License files are included alongside the respective assets. The supplied site's license is retained in website-license.md.
