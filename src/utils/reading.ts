import { createHash } from "node:crypto";
import times from "../noteDates.json";
export function stamp(key: string) {
	const dates: Record<string, string[]> = times;
	const [first, last] = dates[key] ?? [];
	return first
		? `首次收录 ${first}${last > first ? ` · 最近更新 ${last}` : ""}`
		: "";
}
export function paperId(url: string) {
	return url
		.replace(/\/$/, "")
		.split("/")
		.pop()
		?.replace(/\.md$/, "")
		.toLowerCase();
}
export function studyId(file: string) {
	return createHash("sha256").update(file).digest("hex").slice(0, 12);
}
