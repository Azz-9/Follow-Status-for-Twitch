// Injected before popup.js in the screenshots: a fake `chrome` API serving made-up channels.
if (location.pathname.endsWith("/popup.html")) {
	const svg = (viewBox, body) =>
		`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${viewBox.split(" ")[2] * 3}" height="${viewBox.split(" ")[3] * 3}">${body}</svg>`)}`;
	const eyes = (x1, x2, y, r = 4, color = "#1c1530") =>
		`<g fill="${color}"><circle cx="${x1}" cy="${y}" r="${r}"/><circle cx="${x2}" cy="${y}" r="${r}"/></g>`;

	// name: [background, drawing on a 100x100 canvas]
	const avatars = {
		cat: ["#ffb45c", `<path d="M22 22l20 14h16l20-14v40c0 16-12 24-28 24S22 78 22 62Z" fill="#33264d"/>${eyes(39, 61, 55, 5, "#ffe27a")}<path d="M46 65h8l-4 5Z" fill="#ff8fa3"/>`],
		robot: ["#1f8a8c", `<path d="M50 14v16" stroke="#e8f4f2" stroke-width="5"/><circle cx="50" cy="14" r="6" fill="#ff7a59"/><rect x="20" y="30" width="60" height="48" rx="12" fill="#e8f4f2"/><rect x="29" y="42" width="42" height="18" rx="9" fill="#14363d"/>${eyes(40, 60, 51, 4.5, "#6ff2d8")}<path d="M40 69h20" stroke="#14363d" stroke-width="4"/>`],
		planet: ["#1b1f4b", `<g fill="#fff"><circle cx="18" cy="22" r="2"/><circle cx="82" cy="18" r="2.5"/><circle cx="80" cy="80" r="2"/><circle cx="22" cy="78" r="2.5"/></g><circle cx="50" cy="50" r="22" fill="#ff8f6b"/><path d="M30 42a22 22 0 0 1 40 0Z" fill="#ffc09a"/><ellipse cx="50" cy="52" rx="38" ry="9" fill="none" stroke="#ffe3b8" stroke-width="5" transform="rotate(-18 50 52)"/>`],
		frog: ["#ffd95e", `<g fill="#3fa65a"><circle cx="33" cy="34" r="13"/><circle cx="67" cy="34" r="13"/><rect x="16" y="36" width="68" height="46" rx="23"/></g><g fill="#fff"><circle cx="33" cy="33" r="8"/><circle cx="67" cy="33" r="8"/></g>${eyes(33, 67, 34)}<path d="M34 60q16 12 32 0" fill="none" stroke="#1d5930" stroke-width="4" stroke-linecap="round"/>`],
		mountain: ["#ff9e80", `<circle cx="66" cy="36" r="14" fill="#fff0c2"/><path d="M0 82l34-46 26 34 14-16 26 32v14H0Z" fill="#5b3a78"/><path d="M34 36l12 16-9-3-6 6-6-6Z" fill="#fff"/><path d="M0 88q50-14 100 0v12H0Z" fill="#33204f"/>`],
		fox: ["#2d4a6b", `<path d="M16 20l22 14h24l22-14-4 40-30 26-30-26Z" fill="#f47b3a"/><path d="M20 60l18-6 12 32ZM80 60l-18-6-12 32Z" fill="#fff3e4"/>${eyes(37, 63, 52)}<circle cx="50" cy="82" r="5" fill="#1c1530"/>`],
		ghost: ["#7fd1c7", `<path d="M24 84V46a26 26 0 0 1 52 0v38l-9-8-8 8-9-8-9 8-8-8Z" fill="#fff"/>${eyes(41, 59, 46, 5)}<ellipse cx="50" cy="59" rx="4" ry="6" fill="#1c1530"/>`],
		mushroom: ["#9bcf6a", `<path d="M38 52h24l5 34H33Z" fill="#fff1d9"/><path d="M12 56a38 36 0 0 1 76 0Z" fill="#d93f4c"/><g fill="#fff"><circle cx="36" cy="40" r="7"/><circle cx="60" cy="32" r="6"/><circle cx="72" cy="48" r="5"/></g>${eyes(44, 56, 68, 3)}`],
		penguin: ["#bfe3ff", `<ellipse cx="50" cy="56" rx="32" ry="36" fill="#22304f"/><path d="M50 42c10-14 24-4 20 10 4 24-8 36-20 36S26 76 30 52c-4-14 10-24 20-10Z" fill="#fff"/>${eyes(41, 59, 50)}<path d="M43 58h14l-7 9Z" fill="#ffa62b"/>`],
		headphones: ["#e0567b", `<circle cx="50" cy="54" r="25" fill="#ffd9b8"/><path d="M25 50c0-22 50-22 50 0-14-2-22-6-28-12-4 6-12 10-22 12Z" fill="#4a2140"/><path d="M20 56a30 32 0 0 1 60 0" fill="none" stroke="#fff" stroke-width="6"/><rect x="13" y="50" width="14" height="22" rx="6" fill="#fff"/><rect x="73" y="50" width="14" height="22" rx="6" fill="#fff"/>${eyes(41, 59, 57, 3.5)}<path d="M43 67q7 6 14 0" fill="none" stroke="#1c1530" stroke-width="3" stroke-linecap="round"/>`],
		cactus: ["#f7c873", `<path d="M22 40v12q0 10 12 10h32q12 0 12-10V34" fill="none" stroke="#2f7d57" stroke-width="13" stroke-linecap="round"/><rect x="38" y="16" width="24" height="62" rx="12" fill="#3c9a6c"/><path d="M28 74h44l-6 20H34Z" fill="#c25a3c"/>${eyes(45, 55, 40, 3)}`],
		octopus: ["#263a7a", `<g fill="none" stroke="#c77dff" stroke-width="10" stroke-linecap="round"><path d="M30 60q-4 18-14 18M42 64q0 20-8 24M58 64q0 20 8 24M70 60q4 18 14 18"/></g><path d="M22 46a28 28 0 0 1 56 0c0 14-10 24-28 24S22 60 22 46Z" fill="#c77dff"/>${eyes(40, 60, 48, 5)}`],
		rocket: ["#5a4fcf", `<path d="M42 72h16l-8 22Z" fill="#ffb02e"/><path d="M34 52L20 74l16-4ZM66 52l14 22-16-4Z" fill="#ff5d5d"/><path d="M50 8c18 16 20 40 14 64H36C30 48 32 24 50 8Z" fill="#fff"/><circle cx="50" cy="40" r="9" fill="#58c4f6" stroke="#2c2b5c" stroke-width="4"/>`],
		bear: ["#a8d8b9", `<g fill="#8a5a3c"><circle cx="27" cy="30" r="12"/><circle cx="73" cy="30" r="12"/><circle cx="50" cy="54" r="32"/></g><ellipse cx="50" cy="66" rx="15" ry="12" fill="#e8c9a4"/>${eyes(38, 62, 50)}<ellipse cx="50" cy="61" rx="6" ry="4" fill="#1c1530"/>`],
		sword: ["#30343f", `<g transform="rotate(45 50 50)"><path d="M43 14l7-10 7 10v48H43Z" fill="#dfe7f2"/><path d="M50 4l7 10v48h-7Z" fill="#aab8cc"/><rect x="30" y="62" width="40" height="8" rx="3" fill="#f2b33d"/><rect x="45" y="70" width="10" height="20" fill="#8c4b36"/><circle cx="50" cy="92" r="6" fill="#f2b33d"/></g>`],
		mug: ["#f4a6b7", `<path d="M66 46h8q12 0 12 12T74 70h-8" fill="none" stroke="#fff" stroke-width="7"/><path d="M22 38h48v34q0 14-14 14H36q-14 0-14-14Z" fill="#fff"/><path d="M36 28q-6-6 0-14M54 28q-6-6 0-14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${eyes(38, 54, 58)}<path d="M41 67q5 5 10 0" fill="none" stroke="#1c1530" stroke-width="3" stroke-linecap="round"/>`],
		moon: ["#39306b", `<path d="M62 14a38 38 0 1 0 22 54A32 32 0 0 1 62 14Z" fill="#ffe9a8"/><g fill="#fff"><circle cx="76" cy="32" r="3"/><circle cx="66" cy="48" r="2"/><circle cx="86" cy="50" r="2"/></g>`],
		slime: ["#ffe0ec", `<path d="M12 82c0-34 18-54 38-54s38 20 38 54c0 6-76 6-76 0Z" fill="#4aa8e8"/><ellipse cx="36" cy="44" rx="7" ry="4" fill="#fff" opacity=".7" transform="rotate(-35 36 44)"/>${eyes(40, 60, 62, 5)}<path d="M44 72q6 5 12 0" fill="none" stroke="#1c1530" stroke-width="3" stroke-linecap="round"/>`],
		bunny: ["#8f7ae5", `<g fill="#fff"><ellipse cx="38" cy="26" rx="9" ry="22"/><ellipse cx="62" cy="26" rx="9" ry="22"/><ellipse cx="50" cy="62" rx="28" ry="25"/></g><g fill="#ffb3c6"><ellipse cx="38" cy="28" rx="4" ry="14"/><ellipse cx="62" cy="28" rx="4" ry="14"/><circle cx="33" cy="68" r="5"/><circle cx="67" cy="68" r="5"/></g>${eyes(40, 60, 58)}`],
		wave: ["#ffe7b3", `<circle cx="70" cy="28" r="12" fill="#ff7a59"/><path d="M0 64c14-34 46-38 58-14-12-6-20 0-18 10 4 12 24 14 60 4v36H0Z" fill="#2a7fba"/><path d="M0 84q25-12 50 0t50 0v16H0Z" fill="#175a8c"/>`],
	};

	// Box arts of made-up games, on a 102x136 canvas
	const label = (text, color) =>
		`<text x="51" y="26" text-anchor="middle" font-family="Poppins, Segoe UI, sans-serif" font-weight="800" font-size="19" fill="${color}">${text}</text>`;
	const games = {
		Starforge: `<rect width="102" height="136" fill="#101a45"/><circle cx="80" cy="112" r="44" fill="#f2683c"/><path d="M50 40l16 46-16-9-16 9Z" fill="#fff"/><path d="M44 84h12l-6 22Z" fill="#ffc94d"/>${label("STAR", "#ffc94d")}`,
		"Moss Hollow": `<rect width="102" height="136" fill="#d8ecc0"/><path d="M0 96q50-34 102 0v40H0Z" fill="#4c8f4a"/><path d="M50 38l28 46H22Z" fill="#26603c"/><path d="M50 60l34 48H16Z" fill="#2f7547"/>${label("MOSS", "#26603c")}`,
		"Neon Drift": `<rect width="102" height="136" fill="#36105c"/><circle cx="51" cy="72" r="30" fill="#ff5fa2"/><rect y="82" width="102" height="54" fill="#180630"/><path d="M51 82L10 136M51 82l41 54M0 104h102" stroke="#3ce6e0" stroke-width="3"/><path d="M28 118l8-16h30l8 16v10H28Z" fill="#ffe14d"/>${label("DRIFT", "#3ce6e0")}`,
		"Crown & Keep": `<rect width="102" height="136" fill="#f0b24a"/><path d="M14 136V58h12v10h12V58h26v10h12V58h12v78Z" fill="#6d2f2a"/><path d="M40 136v-26a11 11 0 0 1 22 0v26Z" fill="#2d1210"/>${label("KEEP", "#6d2f2a")}`,
	};
	const gameNames = Object.keys(games);

	// [avatar, game, viewers, title]; channels without a game are offline
	const channels = [
		["fox", "Starforge", 18400, "Ranked climb, day 12"],
		["headphones", "Neon Drift", 9200, "Time trials with viewers"],
		["robot", "Starforge", 7100, "Building the biggest ship"],
		["penguin", "Moss Hollow", 5300, "Cozy evening run"],
		["planet", "Starforge", 4200, "First playthrough"],
		["cat", "Crown & Keep", 3100, "Hardcore, no hits"],
		["octopus", "Neon Drift", 2400, "New season cars"],
		["mug", "Moss Hollow", 1500, "Coffee and mushrooms"],
		["rocket", "Starforge", 900, "Speedrun practice"],
		["frog", "Crown & Keep", 420, "Siege night"],
		["mountain"], ["ghost"], ["bear"], ["mushroom"], ["slime"], ["moon"], ["cactus"], ["sword"], ["bunny"], ["wave"],
	];
	const scenes = {
		overview: {favorites: ["fox", "penguin"], newStreams: [], search: ""},
		favorites: {favorites: ["cat", "mug", "planet", "bear", "moon"], newStreams: ["mug", "robot", "frog"], search: ""},
		search: {favorites: ["fox", "penguin"], newStreams: [], search: "starforge", extraLive: ["ghost", "bear", "moon", "slime", "bunny"]},
	};
	const scene = scenes[location.hash.slice(1)];
	scene.extraLive?.forEach((id, i) => {
		channels.find((channel) => channel[0] === id).push("Starforge", 300 - i * 50, "Exploring the outer rim");
	});

	const data = {
		token: "demo",
		followed: channels.map(([id]) => ({broadcaster_id: id, broadcaster_login: id, broadcaster_name: id})),
		live: channels.filter(([, game]) => game).map(([id, game, viewers, title]) => ({
			user_id: id, game_id: String(gameNames.indexOf(game)), game_name: game, viewer_count: viewers, title,
		})),
		boxArts: Object.fromEntries(gameNames.map((name, i) => [String(i), svg("0 0 102 136", games[name])])),
		profileImages: Object.fromEntries(Object.entries(avatars).map(([id, [background, body]]) =>
			[id, svg("0 0 100 100", `<rect width="100" height="100" fill="${background}"/>${body}`)])),
		newStreams: scene.newStreams,
		favorites: scene.favorites,
	};

	Object.defineProperty(window, "chrome", {
		value: {
			runtime: {
				onMessage: {addListener() {}},
				sendMessage: async ({type}) => type === "GET_DATA" ? data : {ok: true},
			},
		},
	});

	window.addEventListener("load", () => setTimeout(() => {
		if (!scene.search) return;
		const input = document.getElementById("search-bar");
		input.value = scene.search;
		input.dispatchEvent(new Event("input"));
	}, 200));
}
