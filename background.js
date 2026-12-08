importScripts("config.js")
const CLIENT_ID = CONFIG.CLIENT_ID;
const REDIRECT_URL = chrome.identity.getRedirectURL();

// --- Auth ---
async function authenticate() {
	const scopes = "user:read:follows";
	const authURL =
		`https://id.twitch.tv/oauth2/authorize` +
		`?client_id=${CLIENT_ID}` +
		`&redirect_uri=${encodeURIComponent(REDIRECT_URL)}` +
		`&response_type=token` +
		`&scope=${scopes}`;

	return new Promise((resolve, reject) => {
		chrome.identity.launchWebAuthFlow({url: authURL, interactive: true}, (redirectURL) => {
			if (chrome.runtime.lastError || !redirectURL) {
				return reject(new Error(chrome.runtime.lastError?.message ?? "Authentication cancelled"));
			}
			// Le token est dans le fragment : #access_token=xxx&...
			const params = new URLSearchParams(new URL(redirectURL).hash.slice(1));
			const token = params.get("access_token");
			if (!token) return reject(new Error("Authentication refused"));
			resolve(token);
		});
	});
}

// Supprime la session et les données du compte, mais garde les favoris
async function clearSession() {
	await chrome.storage.local.remove(
		["token", "userId", "followed", "live", "boxArts", "profileImages", "newStreams", "lastValidation"]);
	updateBadge(0);
}

async function expireSession() {
	await clearSession();
	// Notifier la popup si elle est ouverte
	chrome.runtime.sendMessage({type: "AUTH_EXPIRED"}).catch(() => {
	});
}

// Twitch demande de valider le token au démarrage puis toutes les heures
async function validateToken(token) {
	const {lastValidation = 0} = await chrome.storage.local.get("lastValidation");
	if (Date.now() - lastValidation < 60 * 60 * 1000) return;

	const res = await fetch("https://id.twitch.tv/oauth2/validate", {
		headers: {Authorization: `OAuth ${token}`},
	});

	if (res.status === 401) {
		await expireSession();
		throw new Error("AUTH_EXPIRED");
	}

	if (res.ok) await chrome.storage.local.set({lastValidation: Date.now()});
}

async function logout() {
	const {token} = await chrome.storage.local.get("token");
	await clearSession();
	if (!token) return;

	await fetch("https://id.twitch.tv/oauth2/revoke", {
		method: "POST",
		body: new URLSearchParams({client_id: CLIENT_ID, token}),
	}).catch((e) => console.error("Revoke error", e));
}

// --- API Twitch ---
async function twitchFetch(endpoint, token) {
	const res = await fetch(`https://api.twitch.tv/helix/${endpoint}`, {
		headers: {
			"Client-Id": CLIENT_ID,
			Authorization: `Bearer ${token}`,
		},
	});

	if (res.status === 401) {
		await expireSession();
		throw new Error("AUTH_EXPIRED");
	}

	if (!res.ok) {
		throw new Error(`Twitch API error: ${res.status}`);
	}

	return res.json();
}

async function getUserId(token) {
	const data = await twitchFetch("users", token);
	return data.data[0].id;
}

async function getFollowedChannels(userId, token) {
	// Paginer si l'utilisateur follow beaucoup de chaînes
	let channels = [],
		cursor = null;
	do {
		const url = `channels/followed?user_id=${userId}&first=100` + (cursor ? `&after=${cursor}` : "");
		const data = await twitchFetch(url, token);
		channels.push(...data.data);
		cursor = data.pagination?.cursor;
	} while (cursor);
	return channels; // [{ broadcaster_id, broadcaster_name, ... }]
}

async function getFollowedChannelsStreaming(userId, token) {
	let streams = [],
		cursor = null;
	do {
		const url = `streams/followed?user_id=${userId}&first=100` + (cursor ? `&after=${cursor}` : "");
		const data = await twitchFetch(url, token);
		streams.push(...data.data);
		cursor = data.pagination?.cursor;
	} while (cursor);
	return streams; // seulement les streams en live
}

async function getGameBoxArts(gameIds, token) {
	// Dédoublonner, puis requêter par lots de 100 (limite de l'API)
	const uniqueIds = [...new Set(gameIds.filter(Boolean))];
	const results = {};
	const BATCH_SIZE = 100;

	for (let i = 0; i < uniqueIds.length; i += BATCH_SIZE) {
		const batch = uniqueIds.slice(i, i + BATCH_SIZE);
		const query = batch.map((id) => `id=${encodeURIComponent(id)}`).join("&");
		const data = await twitchFetch(`games?${query}`, token);
		for (const game of data?.data ?? []) {
			results[game.id] = game.box_art_url;
		}
	}

	return results;
}

async function getUserProfileImages(userIds, token) {
	if (userIds.length === 0) return {};

	const results = {};
	const BATCH_SIZE = 100;

	for (let i = 0; i < userIds.length; i += BATCH_SIZE) {
		const batch = userIds.slice(i, i + BATCH_SIZE);
		const query = batch.map((id) => `id=${encodeURIComponent(id)}`).join("&");

		try {
			const data = await twitchFetch(`users?${query}`, token);
			if (data?.data) {
				for (const user of data.data) {
					results[user.id] = user.profile_image_url;
				}
			}
		} catch (e) {
			console.error("getUserProfileImages batch error:", e);
		}
	}

	return results;
}

// --- Badge ---
function updateBadge(count, hasNew = false) {
	const text = count > 0 ? String(count) : "";
	chrome.action.setBadgeText({text});
	chrome.action.setBadgeBackgroundColor({
		color: hasNew ? "#ff6905" : "#9147ff"
	});
}

// --- Refresh périodique ---
async function refresh() {
	const {token} = await chrome.storage.local.get("token");
	if (!token) return;

	try {
		await validateToken(token);
		const {userId} = await chrome.storage.local.get("userId");
		const {live: previousLive = []} = await chrome.storage.local.get("live");

		const previousLiveIds = new Set(previousLive.map(s => s.user_id));

		const followed = await getFollowedChannels(userId, token);
		const ids = followed.map(c => c.broadcaster_id);
		const live = await getFollowedChannelsStreaming(userId, token);
		const gameIds = live.map((s) => s.game_id).filter(Boolean);
		const [boxArts, profileImages] =
			await Promise.all([getGameBoxArts(gameIds, token), getUserProfileImages(ids, token)]);

		const currentLiveIds = new Set(live.map(s => s.user_id));

		// Récupérer la liste existante des nouveaux streams
		const {newStreams: existingNewStreams = []} = await chrome.storage.local.get("newStreams");
		const newStreamsSet = new Set(existingNewStreams);

		// Ajouter ceux qui viennent de passer en live
		for (const id of currentLiveIds) {
			if (!previousLiveIds.has(id)) newStreamsSet.add(id);
		}
		// Retirer ceux qui ne sont plus en live
		for (const id of newStreamsSet) {
			if (!currentLiveIds.has(id)) newStreamsSet.delete(id);
		}

		const newStreams = [...newStreamsSet];

		// Ne rien réécrire si l'utilisateur s'est déconnecté pendant le refresh
		const {token: currentToken} = await chrome.storage.local.get("token");
		if (currentToken !== token) return;

		await chrome.storage.local.set({followed, live, boxArts, profileImages, newStreams});
		updateBadge(live.length, newStreams.length > 0);
	} catch (e) {
		console.error("Refresh error", e);
	}
}

// Lancer un refresh toutes les 2 minutes
function createRefreshAlarm() {
	chrome.alarms.create("refresh", {periodInMinutes: 2});
}

// Recréer l'alarme si elle a disparu (ex. extension désactivée puis réactivée)
chrome.alarms.get("refresh").then((alarm) => {
	if (!alarm) createRefreshAlarm();
});

chrome.runtime.onInstalled.addListener(() => {
	createRefreshAlarm();
	refresh();
});
// Les alarmes ne sont pas garanties après un redémarrage du navigateur
chrome.runtime.onStartup.addListener(async () => {
	createRefreshAlarm();
	await chrome.storage.local.remove("lastValidation");
	refresh();
});
chrome.alarms.onAlarm.addListener((alarm) => {
	if (alarm.name === "refresh") refresh();
});

// Écouter les messages de la popup
chrome.runtime.onMessage.addListener((msg, _, sendResponse) => {
	if (msg.type === "GET_DATA") {
		chrome.storage.local.get(["followed", "live", "token", "boxArts", "profileImages", "newStreams", "favorites"], sendResponse);
		return true;
	}
	if (msg.type === "LOGIN") {
		authenticate()
			.then(async (token) => {
				const userId = await getUserId(token);
				await chrome.storage.local.set({token, userId});
				await refresh();
				sendResponse({ok: true});
			})
			.catch((e) => sendResponse({ok: false, error: e.message}));
		return true;
	}
	if (msg.type === "LOGOUT") {
		logout().then(() => sendResponse({ok: true}));
		return true;
	}
	if (msg.type === "REFRESH") {
		refresh().then(() => sendResponse({ok: true}));
		return true;
	}
	if (msg.type === "CLEAR_NEW_STREAMS") {
		chrome.storage.local.set({newStreams: []});
		chrome.storage.local.get("live", ({live = []}) => {
			updateBadge(live.length, false);
		});
		sendResponse({ok: true});
	}
	if (msg.type === "SET_FAVORITES") {
		chrome.storage.local.set({ favorites: msg.favorites });
		sendResponse({ ok: true });
	}
});
