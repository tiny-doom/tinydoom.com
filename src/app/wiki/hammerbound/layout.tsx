import type { ReactNode } from "react";
import { SaucerField } from "../../saucer-field";
import { StarField } from "../../star-field";

export default function WikiLayout({ children }: { children: ReactNode }) {
	return <div className="hammerbound-wiki-site"><div className="classic-wiki-backdrop"><StarField /><SaucerField /></div>{children}</div>;
}
