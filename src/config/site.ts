export const siteConfig = {
  name: 'Blog | Maximilian Andreas Heinrich',
  shortName: 'Blog',
  description: 'Ein persönlicher Blog über Recht und Wirtschaft. Hier dokumentiere ich meine eigenständige Auseinandersetzung mit juristischen Fragestellungen, wirtschaftlichen Zusammenhängen und den Grundlagen des Rechnungswesens.',
  author: {
    name: 'Maximilian Andreas Heinrich',
    title: 'Schüler am Gymnasium Königsbrunn',
    description: 'Ein persönlicher Blog über Recht und Wirtschaft. Hier dokumentiere ich meine eigenständige Auseinandersetzung mit juristischen Fragestellungen, wirtschaftlichen Zusammenhängen und den Grundlagen des Rechnungswesens.',
    avatar: '/avatar.png',
    social: [
      { name: 'LinkedIn', url: 'https://www.linkedin.com/in/maxhei/', icon: 'simple-icons:linkedin' },
      { name: 'Email', url: 'mailto:kontakt@maximilianheinrich.com', icon: 'lucide:mail' },
      { name: 'Website', url: 'https://maximilianheinrich.com', icon: 'lucide:link' }
    ]
  },
  contentWidth: '56rem',
  ui: {
    navbar: {
      sticky: true
    },
    dock: {
      enabled: true
    }
  },
  nav: ['posts', 'series', 'archives'],
  footerNav: ['archives'],
  comments: {
    enabled: false,
    provider: 'giscus',
    giscus: {
      repo: '',
      repoId: '',
      category: '',
      categoryId: '',
      mapping: 'pathname',
      strict: '0',
      reactionsEnabled: '1',
      emitMetadata: '0',
      inputPosition: 'bottom',
      theme: 'preferred_color_scheme'
    }
  },
  analytics: {
    enabled: false,
    provider: 'umami',
    umami: {
      src: '',
      websiteId: '',
      domains: ''
    }
  },
  gallery: {
    enabled: true,
    defaultLayout: 'justified',
    gap: 10,
    targetRowHeight: 220,
    lastRowBehavior: 'center',
    columnWidth: 220,
    columns: 'auto'
  },
  lightbox: {
    enabled: true
  },
  /**
   * Newsletter sign-up card, backed by Buttondown.
   *
   * Buttondown's free plan has no RSS-to-email, but it does include the API,
   * so two small Netlify functions stand in for it:
   *
   *   netlify/functions/newsletter-subscribe.mts  relays sign-ups
   *   netlify/functions/newsletter-rss.mts        turns new posts into emails
   *
   * Buttondown keeps the parts that are genuinely hard — the subscriber list,
   * double opt-in, unsubscribe, deliverability and bounce handling — so the
   * site never stores an address itself. Set `BUTTONDOWN_API_KEY` in Netlify →
   * Site configuration → Environment variables (create the key at Buttondown →
   * Settings → Programming → API). While it is unset the card is hidden, so a
   * form that subscribes nobody is never shown to readers.
   *
   * The free plan has no Tags, so German and English readers share one list and
   * each new post produces one email. Add per-language tags here if you upgrade.
   */
  newsletter: {
    enabled: false,
    // Whether a new post is sent automatically or left as a draft to review is
    // NOT set here: the scheduled function reads it at run time, from the
    // Netlify environment variables NEWSLETTER_AUTO_SEND ("true" to send) and
    // NEWSLETTER_AUTO_SEND_DELAY_MINUTES (the cancellation window, 0 to send
    // at once). Keeping it there means the behaviour can be changed without a
    // redeploy. Drafts are the default.
    showOnPosts: false,
    showOnHome: false,
    privacyUrl: 'https://maximilianheinrich.com/privacy'
  },
  post: {
    relatedCount: 3,
    license: {
      enabled: true,
      name: 'CC BY-NC-SA 4.0',
      url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
      description: 'Dieses Werk ist lizenziert unter einer Creative Commons Namensnennung – Nicht kommerziell – Weitergabe unter gleichen Bedingungen 4.0 International Lizenz.'
    }
  }
} satisfies {
  name: string;
  shortName: string;
  description: string;
  author: {
    name: string;
    title: string;
    description: string;
    avatar: string;
    social: Array<{ name: string; url: string; icon: string }>;
  };
  contentWidth: `${number}rem`;
  ui: {
    navbar: {
      sticky: boolean;
    };
    dock: {
      enabled: boolean;
    };
  };
  nav: Array<string | { label: string; href: string; icon: string }>;
  footerNav: Array<string | { label: string; href: string; icon: string }>;
  comments: Record<string, any>;
  analytics: Record<string, any>;
  gallery: Record<string, any>;
  lightbox: Record<string, any>;
  newsletter: {
    enabled: boolean;
    showOnPosts: boolean;
    showOnHome: boolean;
    privacyUrl: string;
  };
  post: Record<string, any>;
};
