import { href } from '../config.js';

export const GET = ({ site }) => new Response(`User-agent: *\nAllow: /\nSitemap: ${new URL(href('/sitemap-index.xml'), site)}\n`);
