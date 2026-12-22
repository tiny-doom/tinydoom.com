import { formatWikiValue, getWikiPage } from "../../lib/catalog";
import { WikiSprite } from "./catalog-item";

export function CurrencyAmount({ amount, currency }: { amount: number; currency: "marbles" | "voidstars" }) {
	const icon = getWikiPage("currency", currency)?.icon;
	const size = Math.max(icon?.frame?.width ?? icon?.width ?? 0, icon?.frame?.height ?? icon?.height ?? 0);
	return <span className="classic-inline-currency"><WikiSprite asset={icon ?? null} scale={size ? Math.max(1, Math.floor(24 / size)) : 1} />{formatWikiValue(amount)} {currency}</span>;
}
