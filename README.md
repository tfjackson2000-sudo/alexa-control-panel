# Alexa Routines Control Panel

A clean, mobile- and tablet-friendly web control panel for triggering your most commonly used Amazon Alexa routines from any browser — ready to host for free on **GitHub Pages**.

## Features

- **12 Pre-configured Common Routines**: Good Morning, Good Night, Leaving Home, Welcome Home, Movie Time, Dinner Time, Focus / Work Mode, All Lights Off, All Lights On, Wind Down, Party Mode, and Eco Climate.
- **Flexible Webhook Support**: Works with **Voice Monkey**, **Virtual Smart Home (URL Routine Trigger)**, **Home Assistant Webhooks**, **IFTTT**, or any custom GET/POST webhook URL.
- **Privacy-First for GitHub Pages**: All webhook URLs and API tokens are stored locally in your browser (`localStorage`), never hardcoded into the public repository.
- **Backup & Sync**: Export/Import your setup as a JSON file to sync across phones, tablets, and desktops.
- **Search, Categories, Favorites & Activity Log**: Filter by category, star your favorites, toggle dark/light theme, and view recent triggers.
- **Demo Mode**: Unlinked routines simulate a trigger so you can test the dashboard right away.

## How to Connect Alexa Routines

Because Amazon Alexa does not expose a direct public API for static web pages, connect each button using any webhook bridge:

1. **Voice Monkey (Recommended)**
   - Enable the **Voice Monkey** Alexa skill and create virtual devices (e.g., `good-morning`).
   - In the Alexa app, set your Routine trigger to **When this happens → Smart Home → [your Voice Monkey device]**.
   - Click the **Settings** gear icon in the control panel and paste your Voice Monkey API Token.
   - Click the pencil icon (`✎`) on a routine card, choose **Voice Monkey (Device ID)**, and enter the device ID.
2. **Virtual Smart Home (URL Routine Trigger)**
   - Create a trigger at `virtualsmarthome.xyz` and link it to your Alexa Routine.
   - Edit a routine card, pick **Virtual Smart Home**, and paste the trigger URL.
3. **Home Assistant / IFTTT / Custom Webhook**
   - Edit a routine card, paste your webhook URL, choose `GET` or `POST`, and add an optional JSON payload.

## Deploy to GitHub Pages

1. Push this repository to GitHub (branch `main`).
2. Open your repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions** (the included `.github/workflows/pages.yml` handles deployment automatically).
4. Once deployed, bookmark `https://<your-username>.github.io/<your-repo>/` on your phone, tablet, or desktop!
