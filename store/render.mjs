// Renders the extension icons, the store promo tile and the store screenshots with headless Chrome.
// Usage: node store/render.mjs   (set CHROME to use another Chrome binary)
import {spawn} from "node:child_process";
import {mkdtemp, readFile, rm, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";

const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const asset = (path) => new URL(path, import.meta.url);

const profile = await mkdtemp(join(tmpdir(), "store-render-"));
const chrome = spawn(CHROME, [
	"--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
	"--no-first-run", "--allow-file-access-from-files", "about:blank",
]);
const exited = new Promise((resolve) => chrome.once("exit", resolve));

try {
	const browserUrl = await new Promise((resolve, reject) => {
		let log = "";
		chrome.once("error", reject);
		chrome.once("exit", () => reject(new Error(`Chrome exited early\n${log}`)));
		chrome.stderr.on("data", (chunk) => {
			log += chunk;
			const url = log.match(/ws:\/\/\S+/)?.[0];
			if (url) resolve(url);
		});
	});
	const targets = await (await fetch(`http://${new URL(browserUrl).host}/json`)).json();
	const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
	await new Promise((resolve) => ws.addEventListener("open", resolve, {once: true}));

	let id = 0;
	const pending = new Map();
	const loadListeners = [];
	ws.addEventListener("message", ({data}) => {
		const msg = JSON.parse(data);
		if (msg.method === "Page.loadEventFired") loadListeners.splice(0).forEach((fn) => fn());
		if (msg.method === "Runtime.exceptionThrown") {
			console.error("Page error:", msg.params.exceptionDetails.exception?.description);
			process.exitCode = 1;
		}
		if (!pending.has(msg.id)) return;
		const {resolve, reject} = pending.get(msg.id);
		pending.delete(msg.id);
		msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
	});
	const send = (method, params = {}) => new Promise((resolve, reject) => {
		pending.set(++id, {resolve, reject});
		ws.send(JSON.stringify({id, method, params}));
	});

	async function shoot(url, width, height, output, settle = 0) {
		await send("Emulation.setDeviceMetricsOverride", {width, height, deviceScaleFactor: 1, mobile: false});
		const loaded = new Promise((resolve) => loadListeners.push(resolve));
		await send("Page.navigate", {url: url.href ?? url});
		await loaded;
		await new Promise((resolve) => setTimeout(resolve, settle));
		const {data} = await send("Page.captureScreenshot", {format: "png"});
		await writeFile(output, Buffer.from(data, "base64"));
		console.log(`${width}x${height}  ${fileURLToPath(output)}`);
	}

	await send("Page.enable");
	await send("Runtime.enable");

	// Icons (transparent background). The store wants 16 px of padding around the 128 px one.
	await send("Emulation.setDefaultBackgroundColorOverride", {color: {r: 0, g: 0, b: 0, a: 0}});
	const svg = (await readFile(asset("icon.svg"))).toString("base64");
	for (const [size, padding] of [[16, 0], [32, 0], [48, 0], [128, 16]]) {
		const html = `<body style="margin:0"><img style="display:block;padding:${padding}px;width:${size - 2 * padding}px" src="data:image/svg+xml;base64,${svg}">`;
		await shoot(`data:text/html,${encodeURIComponent(html)}`, size, size, asset(`../icons/icon-${size}.png`));
	}
	await send("Emulation.setDefaultBackgroundColorOverride");
	await send("Emulation.setScrollbarsHidden", {hidden: false});

	await shoot(asset("promo.html"), 440, 280, asset("promo-440x280.png"));

	// Screenshots: the real popup, with demo data served by a fake `chrome` API
	await send("Page.addScriptToEvaluateOnNewDocument", {source: await readFile(asset("demo-data.js"), "utf8")});
	for (const name of ["overview", "favorites", "search"]) {
		await shoot(new URL(`?${name}`, asset("screenshot.html")), 1280, 800, asset(`screenshot-${name}.png`), 1800);
	}
	ws.close();
} finally {
	chrome.kill();
	await exited;
	await rm(profile, {recursive: true, force: true, maxRetries: 10, retryDelay: 200});
}
