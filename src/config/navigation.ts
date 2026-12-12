import { withBase } from './paths';
import { contentTypes } from './content';
import { siteConfig } from './site';

export type NavigationConfigItem = string | {
  label: string;
  href: string;
  icon: string;
};

const systemRoutes = {
  archives: {
    label: 'Archiv',
    href: '/archives/',
    icon: 'lucide:archive'
  },
  series: {
    label: 'Serien',
    href: '/series/',
    icon: 'lucide:list-ordered'
  }
} satisfies Record<string, {
  label: string;
  href: string;
  icon: string;
}>;

const routeRegistry = {
  ...Object.fromEntries(Object.entries(contentTypes).map(([id, config]) => [id, {
    label: config.label,
    href: config.path,
    icon: config.icon
  }])),
  ...systemRoutes
} as Record<string, {
  label: string;
  href: string;
  icon: string;
}>;

function resolveNavigationItem(item: NavigationConfigItem) {
  if (typeof item !== 'string') return item;
  return routeRegistry[item];
}

function resolveHref(href: string) {
  if (/^(https?:)?\/\//.test(href) || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) {
    return href;
  }
  return withBase(href);
}

export function getNavigation(items: NavigationConfigItem[] = siteConfig.nav) {
  return items
    .map(resolveNavigationItem)
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => ({
      href: resolveHref(item.href),
      label: item.label,
      icon: item.icon
    }));
}

export function getFooterNavigation() {
  return getNavigation(siteConfig.footerNav);
}
