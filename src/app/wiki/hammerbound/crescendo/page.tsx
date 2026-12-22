import { permanentRedirect } from "next/navigation";
import { wikiRoot } from "@/domain/hammerbound-wiki/public";

export default function Page() {
	permanentRedirect(`${wikiRoot}/hammers/crescendo`);
}
