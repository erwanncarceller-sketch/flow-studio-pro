import { NavigationEditorial } from "@/app/components/patterns/navigation-editorial";
import { PAGES } from "@/content/pages";
import { SITE } from "@/content/site";

const links = PAGES.filter((page) => page.nav).map((page) => ({ href: page.route, label: page.label }));

export function SiteHeader({ current }: { current: string }) {
  return <NavigationEditorial brand={SITE.name} links={links} currentPath={current} />;
}
