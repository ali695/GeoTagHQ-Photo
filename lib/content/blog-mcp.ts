// AI connector (MCP) guides. Same rules as blog.ts: plain words, no invented numbers,
// and anything a platform can change is dated or hedged. PinPixl MCP is in development:
// never describe it as available until it is.
import type { BlogPost } from './blog';

export const MCP_POSTS: BlogPost[] = [
  {
    slug: 'wordpress-mcp-connect-claude-chatgpt',
    title: 'WordPress MCP: How to Connect Claude, ChatGPT or Codex to Your WordPress Site',
    metaTitle: 'WordPress MCP: Connect Claude or ChatGPT to WordPress',
    description:
      'An MCP connector lets Claude, ChatGPT, Codex or Antigravity work inside your WordPress site: write posts, fix SEO, update products. The ways to connect, how to stay safe, and what we are building.',
    category: 'AI connectors',
    published: '2026-12-16',
    updated: '2026-12-16',
    answer:
      'A WordPress MCP connector is a bridge that lets an AI assistant such as Claude, ChatGPT, Codex or Antigravity read and change your WordPress site on your behalf. Today you can connect through a plugin you install and configure (including WordPress’s own MCP Adapter), through WordPress.com’s connector if your site is hosted there, or through a hosted service where you sign in and paste one address into your AI app. Whichever you pick, give the AI its own user with only the permissions it needs, and keep a backup.',
    takeaways: [
      'MCP (Model Context Protocol) is an open standard that lets AI apps use outside tools. One connector works in every app that supports it.',
      'WordPress itself now has the building blocks: the Abilities API in WordPress 6.9 and the official MCP Adapter.',
      'Most options today ask you to install a plugin and copy keys around. Hosted connectors remove that step.',
      'Use a separate WordPress user and an Application Password for the AI, so you can see what it did and switch it off in one click.',
    ],
    intro: [
      'Ask an AI assistant to “write a post about our spring sale and publish it on Friday” and, without a connector, the best it can do is hand you text to paste. With a WordPress connector it can create the draft, add the featured image, fill in the SEO title, schedule it, and tell you the link.',
      'That connector is usually an MCP server. Below is what that means in plain words, the ways to set one up today, how to keep your site safe, and what we are building at PinPixl to make the whole thing a sign-in instead of a setup project.',
    ],
    sections: [
      {
        title: 'What MCP actually is',
        paragraphs: [
          'MCP stands for Model Context Protocol. Anthropic published it as an open standard in late 2024, and it has since been adopted across the industry: Claude, ChatGPT, Codex, Claude Code, Cursor, VS Code and Google’s Antigravity can all use MCP servers.',
          'An MCP server is a list of tools with clear instructions, such as “create a post”, “list products” or “update a page’s meta description”. The AI reads the list, decides which tool fits your request, and calls it. The server does the actual work on your site and reports back.',
          'Because it is a standard, you set up a connector once and use it from whichever AI app you prefer, rather than one plugin per chatbot.',
        ],
      },
      {
        title: 'What you can ask an AI to do in WordPress',
        bullets: [
          '**Content.** Draft, edit, schedule and publish posts and pages; tidy categories and tags; find and fix old posts.',
          '**SEO.** Find pages with missing or too-long meta descriptions, rewrite titles, add structured data, suggest internal links, set up redirects.',
          '**Images.** Find images with no alt text or with filenames like IMG_4012.jpg, write alt text in bulk, flag huge files that slow pages down.',
          '**Stores.** In WooCommerce, update prices and stock, create coupons, look up orders and summarise sales for a date range.',
          '**Upkeep.** List plugins with pending updates, check site health, clear caches after big changes.',
        ],
        tip:
          'The AI only gets the tools the connector offers, limited by the WordPress role of the user it signs in as. An Editor account cannot install plugins, however it is asked.',
      },
      {
        title: 'The ways to connect today',
        bullets: [
          '**WordPress’s official MCP Adapter.** WordPress 6.9 added an Abilities API, a standard way for WordPress and plugins to describe what they can do. The MCP Adapter plugin turns those abilities into MCP tools. It is free and the long-term foundation, but it is aimed at developers, and what it can do depends on which plugins register abilities.',
          '**WordPress.com’s connector.** Sites hosted on WordPress.com can connect through WordPress.com’s own MCP connector, managed from your WordPress.com account.',
          '**MCP plugins from WordPress.org.** Several plugins add an MCP server to a self-hosted site. You install the plugin, create keys, and paste a configuration into each AI app. They work, but the setup is fiddly, and every site needs its own copy.',
          '**Hosted connectors.** You sign in to a service, approve access on your site, and paste one address into your AI app. Nothing to install for the basics; the service does the work over WordPress’s built-in REST API.',
        ],
      },
      {
        title: 'Keep your site safe',
        steps: [
          'Create a separate WordPress user for the AI, with the lowest role that covers what you want it to do (Editor for content, Shop Manager for a store, Administrator only if it must manage plugins).',
          'Connect with an Application Password, built into WordPress since version 5.6, rather than your own password. You can revoke it any time under Users → Profile → Application Passwords.',
          'Try big changes on a staging copy first, and keep a recent backup of the live site.',
          'Read what the AI says it is about to delete, publish or email before you say yes. Good connectors mark those tools as destructive so the AI app asks you first.',
        ],
      },
      {
        title: 'What we are building: PinPixl MCP',
        paragraphs: [
          'We run PinPixl, a set of free photo, PDF and image-SEO tools. We are now building **PinPixl MCP**, a hosted connector for WordPress. It is in development, and this is how it is designed to work:',
        ],
        steps: [
          'Create a PinPixl account and add your site’s address.',
          'WordPress shows its own “Authorize application” screen. Click Approve. No plugin, no keys to copy.',
          'Paste one PinPixl MCP address into Claude, ChatGPT, Codex, Claude Code or Antigravity and sign in.',
          'Ask for what you need: posts, pages, media, menus, users, plugins and WooCommerce all work through WordPress’s own API.',
        ],
        tip:
          'Some things WordPress doesn’t expose to outside apps, such as Yoast or Rank Math fields, Elementor layouts and cache clearing. For those, an optional PinPixl add-on plugin can be switched on from your dashboard. Want early access? [Get in touch](/contact) and tell us about your site.',
      },
    ],
    faqs: [
      {
        q: 'Do I need to install anything to connect AI to WordPress?',
        a: 'With most options today, yes: a plugin on the site and a configuration in each AI app. Hosted connectors such as the one we are building only need you to approve access on WordPress’s built-in authorization screen. Deeper features, like editing Elementor layouts, still need a small plugin on the site.',
      },
      {
        q: 'Is it safe to let an AI edit my WordPress site?',
        a: 'It is as safe as the account you give it. Use a separate user with a limited role and an Application Password you can revoke, keep backups, and confirm anything that deletes or publishes. The AI cannot do more than that user is allowed to.',
      },
      {
        q: 'Does this work with ChatGPT as well as Claude?',
        a: 'Yes. MCP is a shared standard. Claude, ChatGPT, Codex, Claude Code and Antigravity can all add remote MCP connectors, though which plans include custom connectors varies by app and changes over time, so check your app’s current settings.',
      },
      {
        q: 'What is the difference between the WordPress MCP Adapter and an MCP plugin?',
        a: 'The MCP Adapter is WordPress’s official bridge: it publishes whatever abilities WordPress and your plugins register. Third-party MCP plugins usually bundle their own set of tools. They can work together, because plugins that register abilities show up in the Adapter too.',
      },
    ],
    tools: ['ai-alt-text', 'image-compressor'],
  },
  {
    slug: 'google-search-console-mcp-claude-chatgpt',
    title: 'Google Search Console MCP: Ask Claude or ChatGPT About Your Search Traffic',
    metaTitle: 'Google Search Console MCP for Claude and ChatGPT',
    description:
      'A Search Console MCP connector lets Claude or ChatGPT read your clicks, queries and indexing data and answer plain questions about them. What exists today, what Google offers officially, and what we are building.',
    category: 'AI connectors',
    published: '2026-12-16',
    updated: '2026-12-16',
    answer:
      'A Google Search Console MCP connector lets an AI assistant pull your own search data, such as queries, clicks, impressions, average position, indexing status and sitemaps, so you can ask questions like “which pages lost clicks this month and why?”. At the time of writing Google does not publish an official Search Console MCP server, so the options are open-source servers you run yourself with your own Google Cloud credentials, or hosted services that handle sign-in for you.',
    takeaways: [
      'Search Console data is yours and free; the connector just lets an AI read it for you.',
      'Google publishes an official MCP server for Google Analytics, but not, at the time of writing, for Search Console.',
      'Self-hosted servers need a Google Cloud project, an OAuth client and a local install. Hosted connectors replace that with a sign-in.',
      'Read-only access is enough for analysis. Only grant more if you want the AI to submit sitemaps.',
    ],
    intro: [
      'Search Console is the most honest SEO data most site owners have: it is Google’s own record of what people searched, which of your pages appeared, and how often they clicked. It is also slow to dig through. Filtering by page, comparing date ranges and exporting to a spreadsheet takes time most people don’t have.',
      'An AI assistant connected to Search Console does that digging for you, and explains what it finds. Here is how it works, the options today, and what we are building.',
    ],
    sections: [
      {
        title: 'What you can ask once it is connected',
        bullets: [
          '“Which pages lost the most clicks compared with last month?”',
          '“Show queries where I rank 8 to 20 with lots of impressions. Those are my easiest wins.”',
          '“Which pages get impressions but almost no clicks? Suggest better titles.”',
          '“Is this URL indexed? If not, why?”',
          '“Have my sitemaps been read recently, and do any have errors?”',
        ],
        paragraphs: [
          'The AI fetches the numbers through Google’s Search Console API and reasons over them. The numbers come from Google; the interpretation comes from the AI, so check its conclusions against the data before acting on them.',
        ],
      },
      {
        title: 'What Search Console data can and can’t tell you',
        bullets: [
          'It covers Google Search only: not Bing, not AI chat answers.',
          'Recent days are incomplete; data usually settles after two or three days.',
          'Performance history goes back about 16 months.',
          'Google hides rare queries for privacy, so query totals don’t always add up to page totals.',
          'Average position is an average across every time you appeared, so treat it as a trend, not a rank.',
        ],
      },
      {
        title: 'The options today',
        bullets: [
          '**Open-source Search Console servers.** Several free projects on GitHub connect Search Console to Claude or other MCP apps. You create a Google Cloud project, enable the Search Console API, make OAuth credentials and run the server on your computer. Powerful, but a technical setup.',
          '**Google’s official Analytics MCP.** Google publishes an MCP server for Google Analytics (GA4). It covers Analytics, not Search Console, and you run it yourself.',
          '**Google Ads.** Google’s Ads team publishes an open-source MCP server too. It needs a Google Ads developer token, which Google has to approve.',
          '**Hosted SEO connectors.** Some SEO platforms now include Search Console in their own connectors, usually on paid plans and alongside their own data.',
        ],
      },
      {
        title: 'Keep your data in your hands',
        bullets: [
          'Grant read-only Search Console access unless you need the AI to submit sitemaps.',
          'Check which Google account you sign in with; the AI sees every property that account can see.',
          'You can remove a connector’s access any time at myaccount.google.com under Security → Your connections to third-party apps & services.',
        ],
      },
      {
        title: 'What we are building: one sign-in for all your Google data',
        paragraphs: [
          'Alongside our WordPress connector, we are building a PinPixl connector for Google data: **Search Console, Google Analytics, Google Ads and Google Business Profile** behind one sign-in, usable from Claude, ChatGPT, Codex, Claude Code and Antigravity.',
          'The point is that it sits next to your website. Ask “which pages lost clicks, and fix their titles”, and the same conversation can read Search Console and update the page in WordPress.',
          'It is in development. The Google part comes after the WordPress connector, because Google reviews apps that ask for access to this data before they can open to the public. [Get in touch](/contact) if you want to try it early.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Is there an official Google Search Console MCP?',
        a: 'Not at the time of writing (December 2026). Google publishes an official MCP server for Google Analytics, and its Ads team publishes one for Google Ads, but Search Console connectors are third-party projects that use Google’s public Search Console API.',
      },
      {
        q: 'Is connecting Search Console to an AI safe?',
        a: 'With read-only access, the connector can look at your performance data but cannot change your site or your Search Console settings. You can revoke access from your Google account at any time.',
      },
      {
        q: 'Do I need a Google Cloud project?',
        a: 'For self-hosted servers, yes: you create your own OAuth credentials. Hosted connectors use their own verified Google app, so you only sign in and approve access.',
      },
      {
        q: 'Can it work with ChatGPT?',
        a: 'Yes, if the connector is a remote MCP server. ChatGPT, Claude, Codex, Claude Code and Antigravity can all add remote MCP connectors, though plan requirements differ by app.',
      },
    ],
    tools: [],
  },
  {
    slug: 'seo-mcp-servers-explained',
    title: 'SEO MCP Servers Explained: What They Do and Which Data to Connect',
    metaTitle: 'SEO MCP Servers Explained: What to Connect and Why',
    description:
      'SEO MCP servers let Claude, ChatGPT or Codex pull keyword, ranking, analytics and site data, then act on it. The four kinds of SEO data you can connect, what to check before you do, and how they fit together.',
    category: 'AI connectors',
    published: '2026-12-16',
    updated: '2026-12-16',
    answer:
      'An SEO MCP server connects an AI assistant to SEO data or tools, so it can answer questions with real numbers instead of guesses. There are four useful kinds: your own data (Search Console, Analytics), market data (keyword volumes, rankings, backlinks from providers such as DataForSEO, Semrush or Ahrefs), site audits (crawling your pages), and your CMS (so the AI can fix what it finds). The best setups combine them.',
    takeaways: [
      'Without data, an AI can only give generic SEO advice. A connector gives it your numbers.',
      'Your own data is free; keyword and backlink data usually costs money per request or needs a paid plan.',
      'Check whether a connector reads only, or can also change your site, before you connect it.',
      'The real gain comes from combining data and action in one conversation: find the problem, then fix it.',
    ],
    intro: [
      'Ask an AI chatbot “how do I rank higher?” and you get a list you could find in any blog post. Ask it the same thing with your Search Console data, a keyword tool and your website connected, and it can tell you which page, which query, and what to change, then make the change.',
      'That is what SEO MCP servers are for. Here is what they connect to, what to watch for, and how we are putting the pieces together at PinPixl.',
    ],
    sections: [
      {
        title: 'The four kinds of SEO data an AI can use',
        bullets: [
          '**Your own performance data.** Search Console (queries, clicks, positions, indexing) and Google Analytics (visits, conversions). Free, accurate for your site, silent about competitors. See our guide to [Search Console MCP](/blog/google-search-console-mcp-claude-chatgpt).',
          '**Market data.** Search volumes, keyword difficulty, who ranks for what, backlinks. This comes from data providers. DataForSEO sells it through an API, and several large SEO suites now offer their own MCP connectors, usually on paid plans.',
          '**Site audits.** A crawler that fetches your pages and checks titles, descriptions, headings, broken links, structured data, image alt text and speed signals.',
          '**Your CMS.** Write access to WordPress or another platform, so the AI can apply fixes: new titles, meta descriptions, alt text, redirects, internal links. See [connecting AI to WordPress](/blog/wordpress-mcp-connect-claude-chatgpt).',
        ],
      },
      {
        title: 'A workflow that shows why combining them matters',
        steps: [
          'Search Console: find pages that lost clicks over the last 28 days.',
          'Market data: check whether the queries they rank for are growing or shrinking, and who now ranks above them.',
          'Audit: fetch each page and look for missing descriptions, thin sections, slow images, broken links.',
          'CMS: rewrite the title and description, add internal links from related posts, compress the heaviest images.',
          'A few weeks later: check Search Console again to see whether clicks recovered.',
        ],
        paragraphs: [
          'Each step is possible with separate tools. With connectors, it is one conversation, and the AI keeps the context from step to step.',
        ],
      },
      {
        title: 'What to check before connecting an SEO MCP',
        bullets: [
          '**Read or write.** Know whether the connector can change anything. Write access is useful but deserves a backup and a review step.',
          '**Where the data comes from.** Ask for the source of volumes and rankings. Numbers from different providers often disagree.',
          '**Cost per request.** Market data is usually billed per query. An AI that runs fifty lookups to answer one question can spend more than you expect.',
          '**How you sign in.** OAuth (you approve access and can revoke it) is safer than pasting an API key or password into a config file.',
          '**Which apps it works in.** A remote MCP server works in Claude, ChatGPT, Codex, Claude Code and Antigravity. Some connectors only run on your own computer.',
        ],
      },
      {
        title: 'Image SEO is the easiest win most sites miss',
        paragraphs: [
          'Image search and image results inside web search bring real traffic, and the basics are simple: descriptive filenames, useful alt text, sensible file sizes. Most media libraries have hundreds of images with none of that.',
          'An AI connected to your site can list every image missing alt text and draft it in bulk. You can try the same idea one image at a time with our free [AI Alt Text Generator](/ai-alt-text-generator), and shrink heavy files with the [Image Compressor](/image-compressor).',
        ],
      },
      {
        title: 'What we are building',
        paragraphs: [
          'PinPixl MCP puts these pieces behind one sign-in: your WordPress site (content, SEO fields, images, WooCommerce), site audits, keyword and ranking data, and Google Search Console, Analytics, Ads and Business Profile. Paste one address into your AI app and it can see the data and act on it.',
          'We are building it in stages, starting with WordPress. Nothing is publicly available yet. [Contact us](/contact) if you want early access or have a site you would like us to test with.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What is an SEO MCP server?',
        a: 'A connector that gives an AI assistant access to SEO data or tools through the Model Context Protocol, so it can look up real numbers, such as rankings, search volumes or your Search Console clicks, and in some cases make changes to your site.',
      },
      {
        q: 'Are SEO MCP servers free?',
        a: 'Connecting your own Search Console and Analytics data can be free. Keyword volumes, competitor rankings and backlink data almost always cost money, either per request or through a paid plan.',
      },
      {
        q: 'Can an AI do my SEO for me with an MCP connector?',
        a: 'It can do a lot of the legwork: finding problems, drafting fixes and applying routine changes. It still needs you to decide priorities, check its conclusions and judge what fits your audience.',
      },
      {
        q: 'Which AI apps support SEO MCP servers?',
        a: 'Any app that supports MCP: Claude, ChatGPT, Codex, Claude Code, Cursor, VS Code and Antigravity among them. Remote servers work across all of them; local ones need a desktop app or code editor.',
      },
    ],
    tools: ['ai-alt-text', 'image-compressor'],
  },
];
