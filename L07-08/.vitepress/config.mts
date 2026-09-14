import { defineConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: "PaperBeam",
  description: "A VitePress Site",
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: 'Products', link: '/products' },
      { text: 'API', link: '/api' },
      { text: 'Learning',
        items: [
          { text: "Docs", link: '/learning/docs' },
          { text: "Tutorials", link: '/learning/tutorials' },
          { text: "Resources", link: '/learning/resources' }
        ]
      },
      { text: 'Contact', link: '/contact' }
    ],

    logo: '/logo.png',

    sidebar: [
      {
        text: 'Overview',
        items: [
          { text: 'Products', link: '/products' },
          { text: 'API', link: '/api' }
        ]
      },
      {
        text: 'Learning',
        items: [
          { text: "Docs", link: '/learning/docs' },
          { text: "Tutorials", link: '/learning/tutorials' },
          { text: "Resources", link: '/learning/resources' }
        ]
      }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/Tomasz0720' }
    ]
  }
})
