# Privacy Policy: Follow Status for Twitch

_Last updated: December 27, 2026_

Follow Status for Twitch is a browser extension that shows which of the Twitch channels you follow are currently live. This policy explains what data it handles and how.

**In short:** the extension's data is stored on your device and is only exchanged with Twitch. The developer has no server and never receives any of it. There are no analytics, ads or trackers.

## Data the extension handles

| Data | Purpose |
|---|---|
| Twitch access token | Authenticate requests to Twitch and keep you signed in |
| Your Twitch user ID | Request the list of channels you follow |
| Channels you follow, their live streams, profile picture and category image URLs | Display the channel list and the badge count |
| Channels that recently went live | Mark them as "NEW" |
| Your favorite channels | Pin them to the top of the list |
| Time of the last token check | Check periodically that your Twitch session is still valid |

You sign in on Twitch's own page, so the extension never sees your password. It requests a single read-only permission, `user:read:follows`, and cannot change anything on your Twitch account.

The extension does not access your browsing history or the content of the pages you visit.

## Where the data is stored

This data is stored on your device, in the extension's local storage (`chrome.storage.local`). It is not synced between your devices. The extension does not add its own encryption to this storage.

## Who the data is shared with

The extension communicates only with Twitch, over HTTPS:

- to sign you in, check your session and sign you out (`id.twitch.tv`);
- to retrieve the channels you follow and their live status (`api.twitch.tv`);
- to load profile pictures and category images, from the addresses provided by Twitch.

As with any website or service you connect to, Twitch receives technical information such as your IP address. Twitch's handling of your data is covered by the [Twitch Privacy Notice](https://www.twitch.tv/p/legal/privacy-notice/).

No data is sold, or shared with anyone other than Twitch.

## Keeping and deleting your data

- **Signing out** deletes all the data listed above except your favorites, and asks Twitch to revoke the access token.
- **Uninstalling the extension** deletes all its data from your device, including your favorites. To revoke access on Twitch's side as well, sign out before uninstalling, or disconnect the extension in your [Twitch connection settings](https://www.twitch.tv/settings/connections).

## Limited Use

The use of information received from Twitch APIs adheres to the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), including the Limited Use requirements. Data is used only to provide the extension's single purpose: showing the live status of the channels you follow.

## Changes

If this policy changes, the new version will be published on this page with an updated date.

## Contact

For any question about this policy, open an issue on the [GitHub repository](https://github.com/Azz-9/Follow-Status-for-Twitch/issues).
