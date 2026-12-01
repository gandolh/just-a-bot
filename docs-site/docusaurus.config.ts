import type { Config } from '@docusaurus/types'
import type * as Preset from '@docusaurus/preset-classic'


const baseUrl = process.env.DOCS_BASE ?? '/just-a-bot/docs/'

const config: Config = {
  title: 'just-a-bot',
  tagline: 'One repo, one bot, a lot of commands.',
  url: 'https://example.org',
  baseUrl,
  trailingSlash: true,
  future: { v4: true },
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'warn',
  markdown: {
    // .md (the synced corpus and manual) parses as CommonMark, .mdx (the
    // hand-authored landing) as MDX. 'mdx' for everything breaks on prose: a
    // bare `<` or `{` is JSX.
    format: 'detect',
    hooks: { onBrokenMarkdownLinks: 'throw' },
  },
  i18n: { defaultLocale: 'en', locales: ['en'] },
  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
        },
        blog: false,
        theme: { customCss: './src/css/custom.css' },
      } satisfies Preset.Options,
    ],
  ],
  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      { hashed: true, docsRouteBasePath: '/', indexBlog: false, indexPages: false },
    ],
  ],
  themeConfig: {
    colorMode: { defaultMode: 'dark', disableSwitch: true, respectPrefersColorScheme: false },
    navbar: {
      title: 'just-a-bot',
      items: [{ href: 'https://github.com/gandolh/just-a-bot', label: 'GitHub', position: 'right' }],
    },
  } satisfies Preset.ThemeConfig,
}

export default config
