document.addEventListener("DOMContentLoaded", async () => {
	const main = document.querySelector("main");
	const searchBar = document.getElementById("search-bar");
	const loginBtn = document.getElementById("login-btn");
	const loginOverlay = document.getElementById("overlay");
	const cardTemplate = document.querySelector("#channel-card-template");
	const liveCountBadge = document.querySelector(".live-count-badge");
	const liveCountSpan = liveCountBadge.querySelector(".live-count");

	chrome.runtime.onMessage.addListener((msg) => {
		if (msg.type === "AUTH_EXPIRED") location.reload();
	});

	const cache = await chrome.runtime.sendMessage({type: "GET_DATA"});
	let {token, followed = [], live = [], boxArts = {}, profileImages = {}, newStreams = [], favorites: favArray = []} = cache;
	// Distinguer "aucun follow" de "follows pas encore récupérés"
	let followedLoaded = cache.followed !== undefined;

	if (!token) {
		loginBtn.addEventListener("click", async () => {
			loginBtn.classList.add("loading");
			loginBtn.disabled = true;
			const res = await chrome.runtime.sendMessage({type: "LOGIN"});
			if (res?.ok) {
				location.reload();
			} else {
				loginBtn.classList.remove("loading");
				loginBtn.disabled = false;
			}
		});
		return;
	} else {
		loginOverlay.classList.add("hidden");
		// Tout est inerte par défaut dans le HTML, pour que rien ne soit accessible derrière l'écran de connexion
		document.querySelectorAll("[inert]").forEach((el) => el.inert = false);
		searchBar.focus();
	}

	document.getElementById("logout-btn").addEventListener("click", async () => {
		await chrome.runtime.sendMessage({type: "LOGOUT"});
		location.reload();
	});

	let liveIds, liveMap;

	function indexLive() {
		liveIds = new Set(live.map((s) => s.user_id));
		liveMap = Object.fromEntries(live.map((s) => [s.user_id, s]));
	}

	const newStreamsIds = new Set(newStreams);
	const favorites = new Set(favArray);

	function renderLiveCount() {
		liveCountBadge.classList.toggle("new", newStreamsIds.size > 0);
		liveCountSpan.innerText = newStreamsIds.size > 0
			? `${newStreamsIds.size} new`
			: `${live.length} live`;
	}

	indexLive();
	renderLiveCount();

	chrome.runtime.sendMessage({type: "CLEAR_NEW_STREAMS"});

	function renderCards(list) {
		main.innerHTML = "";

		if (list.length === 0 && followedLoaded) {
			const message = document.createElement("p");
			message.className = "empty-message";
			message.textContent = followed.length === 0
				? "You don't follow any channels yet"
				: "No results";
			main.appendChild(message);
		}

		list.forEach((channel) => {
			const isLive = liveIds.has(channel.broadcaster_id);
			const stream = liveMap[channel.broadcaster_id];
			const isFav = favorites.has(channel.broadcaster_id);
			const isNew = newStreamsIds.has(channel.broadcaster_id);

			const clone = cardTemplate.content.cloneNode(true);
			const card = clone.querySelector(".channel-card");

			card.href = `https://twitch.tv/${channel.broadcaster_login}`;
			card.classList.toggle("live", isLive);
			card.classList.toggle("new", isNew);
			card.classList.toggle("fav", isFav);
			card.title = channel.broadcaster_name + (stream ? ` - ${stream.title}` : "");

			const pp = card.querySelector(".channel-profile-picture");
			pp.alt = channel.broadcaster_name;
			pp.src = profileImages[channel.broadcaster_id] || "";

			if (isLive && stream.game_id) {
				const overlay = card.querySelector(".category-overlay");
				overlay.alt = stream.game_name;
				overlay.src = (boxArts[stream.game_id] || "")
					.replace("{width}", "51")
					.replace("{height}", "68");
			}

			// Badge NEW
			if (isNew) {
				const badge = document.createElement("span");
				badge.className = "badge-new";
				badge.textContent = "NEW";
				card.appendChild(badge);
			}

			// Badge favoris
			const star = card.querySelector(".badge-fav");
			star.addEventListener("click", (e) => {
				e.preventDefault();
				e.stopPropagation();
				if (favorites.has(channel.broadcaster_id)) {
					favorites.delete(channel.broadcaster_id);
				} else {
					favorites.add(channel.broadcaster_id);
				}
				chrome.runtime.sendMessage({type: "SET_FAVORITES", favorites: [...favorites]});
				renderCards(getFilteredAndSorted());
			});

			main.appendChild(card);
		});

		// animation play only once
		requestAnimationFrame(() => {
			main.classList.remove("animated");
		});
	}

	function getSorted(list = followed) {
		return [...list].sort((a, b) => {
			const favA = favorites.has(a.broadcaster_id);
			const favB = favorites.has(b.broadcaster_id);
			const streamA = liveMap[a.broadcaster_id];
			const streamB = liveMap[b.broadcaster_id];
			const liveA = liveIds.has(a.broadcaster_id);
			const liveB = liveIds.has(b.broadcaster_id);

			// Favoris live en premier
			if (favA && liveA && !(favB && liveB)) return -1;
			if (favB && liveB && !(favA && liveA)) return 1;

			// Puis live non favoris
			if (liveA && !liveB) return -1;
			if (liveB && !liveA) return 1;

			// Puis favoris non live
			if (favA && !favB) return -1;
			if (favB && !favA) return 1;

			// Enfin tri par viewers
			const viewersA = streamA?.viewer_count ?? -1;
			const viewersB = streamB?.viewer_count ?? -1;
			return viewersB - viewersA;
		});
	}
	
	function getFilteredAndSorted(list = followed) {
		const q = searchBar.value.toLowerCase();
		return getSorted(list).filter((c) => 
			c.broadcaster_name.toLowerCase().includes(q) ||
			liveMap[c.broadcaster_id] != null &&
			(liveMap[c.broadcaster_id].title.toLowerCase().includes(q) || liveMap[c.broadcaster_id].game_name.toLowerCase().includes(q)))
	}

	renderCards(getFilteredAndSorted());

	searchBar.addEventListener("input", () => {
		renderCards(getFilteredAndSorted())
	});

	// Afficher le cache tout de suite, puis le mettre à jour avec des données fraîches
	await chrome.runtime.sendMessage({type: "REFRESH"});
	const data = await chrome.runtime.sendMessage({type: "GET_DATA"});
	if (!data.token) return;

	({followed = [], live = [], boxArts = {}, profileImages = {}} = data);
	followedLoaded = data.followed !== undefined;
	data.newStreams?.forEach((id) => newStreamsIds.add(id));
	chrome.runtime.sendMessage({type: "CLEAR_NEW_STREAMS"});

	indexLive();
	renderLiveCount();
	renderCards(getFilteredAndSorted());
});