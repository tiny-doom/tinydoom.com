import type { WikiFact } from "../../catalog.types";
import { formatWikiFact, formatWikiValue, getWikiPage } from "../../lib/catalog";
import { FittedSprite } from "./catalog-item";

export function CurrencyAmount({ amount, currency }: { amount: number; currency: "marbles" | "voidstars" }) {
	return <span className="classic-inline-currency"><FittedSprite asset={getWikiPage("currency", currency)?.icon ?? null} box={12} />{formatWikiValue(amount)} {currency}</span>;
}

export function WikiFactValue({ fact }: { fact: WikiFact }) {
	if (fact.display === undefined && typeof fact.value === "number" && (fact.unit === "marbles" || fact.unit === "voidstars")) return <CurrencyAmount amount={fact.value} currency={fact.unit} />;
	return formatWikiFact(fact);
}
