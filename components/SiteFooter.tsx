import { Heart } from "@phosphor-icons/react/dist/ssr";
import { profile } from "@/data/portfolio";
import VisitorStats from "./VisitorStats";
import Year from "./Year";

/** The footer on every page: credit line and visitor count. */
export default function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-5xl px-4 pb-8 sm:px-6">
      <div className="flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="caption-1 inline-flex flex-wrap items-center gap-1.5 text-muted">
          © <Year /> {profile.name}. Designed and built by yours truly
          <Heart size={13} weight="fill" aria-label="with love" className="text-accent-text" />
        </p>
        <VisitorStats />
      </div>
    </footer>
  );
}
