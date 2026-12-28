import type { PageId } from '../types/navigation.ts';

export const PAGE_PATHS: Record<PageId, string> = {
  home: '/',
  about: '/about-us',
  team: '/our-team',
  'before-after': '/before-after',
  treatments: '/treatments',
  gallery: '/gallery',
  blog: '/blog',
  contact: '/contact-us',
  privacy: '/privacy-policy',
  admin: '/admin'
};

export const getPageFromPath = (path: string): PageId => {
  const normalized = path.replace(/\/+$/, '') || '/';
  if (normalized === '/admin' || normalized.startsWith('/admin/')) {
    return 'admin';
  }
  const match = Object.entries(PAGE_PATHS).find(([, routePath]) => routePath === normalized);
  return (match?.[0] as PageId | undefined) ?? 'home';
};
