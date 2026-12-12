# Follow Status for Twitch

A Chrome extension that shows in real time which streamers you follow on Twitch are currently live, right from your toolbar.

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-success)
![Twitch API](https://img.shields.io/badge/Twitch-API-9147FF?logo=twitch&logoColor=white)

## Features

- **Live badge** — the extension icon shows how many followed streamers are currently live
- **New stream alert** — the badge turns orange when a streamer goes live since the last refresh
- **Sorted list** — streamers are sorted by viewer count, with favorites always at the top
- **Favorites** — star any streamer to pin them to the top of the list, even when they're offline
- **NEW badge** — streamers who went live since you last opened the popup are marked NEW
- **Category overlay** — the box art of the game being played appears in the bottom-left of the profile picture
- **Search** — filter by channel name, stream title, or game name
- **Grayscale** — offline streamers are shown in grayscale so you can tell at a glance who's live
- **Auto-refresh** every 2 minutes

## Installation

This extension is not published on the Chrome Web Store. To install it in developer mode:

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (toggle in the top right)
4. Click **Load unpacked**
5. Select the project folder

## Configuration

Before using the extension, you need to create a Twitch application and set your `CLIENT_ID`:

1. Go to [dev.twitch.tv/console](https://dev.twitch.tv/console) and create a new application
2. In the application settings, add the following redirect URL:
   ```
   https://<your-extension-id>.chromiumapp.org/
   ```
   Your extension ID is visible on `chrome://extensions`
3. Copy the **Client ID** of your application
4. Duplicate `config.example.js` and rename it to `config.js`
5. Replace the placeholder with your actual Client ID:
   ```js
   const CONFIG = {
       CLIENT_ID: "your_client_id_here"
   }
   ```

## Usage

On first launch, click the extension icon then click **Sign in with Twitch**. A Twitch authorization window will open asking for access to your follow list.

Once signed in:

- Click the icon to open the popup and see all your followed channels
- Click a card to open the channel on Twitch
- Hover a card and click the **star** to add/remove from favorites
- Use the search bar to filter channels
- Click the log out button (bottom right) to sign out and revoke the token; favorites are kept

## Project structure

```
extension/
├── manifest.json       # Extension configuration (MV3)
├── background.js       # Service worker: auth, API calls, badge, refresh
├── popup.html          # Popup markup
├── popup.js            # Popup display logic
├── popup.css           # Styles
└── icons/
    └── icon-32.png
```

## Twitch API endpoints

| Endpoint | Usage |
|---|---|
| `GET /helix/users` | Fetch user ID and profile pictures |
| `GET /helix/channels/followed` | List of followed channels |
| `GET /helix/streams/followed` | Live streams among followed channels |
| `GET /helix/games` | Category box art |

**Required OAuth scope**: `user:read:follows`

## Permissions

| Permission | Reason |
|---|---|
| `identity` | Twitch OAuth flow via `chrome.identity.launchWebAuthFlow` |
| `storage` | Cache data locally (follows, streams, favorites, token) |
| `alarms` | Auto-refresh every 2 minutes |
| `https://api.twitch.tv/*` | Twitch Helix API calls |
