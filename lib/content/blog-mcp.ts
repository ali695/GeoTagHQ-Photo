// AI connector (MCP) guides. Same rules as blog.ts: plain words, no invented numbers,
// and anything a platform can change is dated or hedged. PinPixl MCP is in development:
// never describe it as available until it is.
import type { BlogPost } from './blog';

export const MCP_POSTS: BlogPost[] = [
  /* ───────────────────────── WordPress MCP ───────────────────────── */
  {
    slug: 'wordpress-mcp-connect-claude-chatgpt',
    title: 'WordPress MCP Server: How to Connect Claude, ChatGPT and Codex to WordPress (2026 Guide)',
    metaTitle: 'WordPress MCP Server: Connect Claude & ChatGPT (2026)',
    description:
      'A WordPress MCP server lets Claude, ChatGPT, Codex, Claude Code or Antigravity manage your site: posts, SEO, images, WooCommerce. Every way to connect, step-by-step setup, security and fixes for common errors.',
    category: 'AI connectors',
    published: '2026-12-16',
    updated: '2026-12-17',
    answer:
      'A WordPress MCP server is a connector that lets an AI assistant such as Claude, ChatGPT, Codex, Claude Code or Antigravity read and change your WordPress site. You can connect through WordPress’s official MCP Adapter plugin, through an MCP plugin from WordPress.org, through WordPress.com’s own connector if your site is hosted there, or through a hosted connector where you sign in and paste one address into your AI app. Give the AI its own user with a limited role and an Application Password, and keep a backup.',
    takeaways: [
      'MCP (Model Context Protocol) is the open standard AI apps use to call outside tools. One WordPress MCP server works in Claude, ChatGPT, Codex, Claude Code, Cursor, VS Code and Antigravity.',
      'WordPress 6.9 added the Abilities API, and the official WordPress MCP Adapter turns those abilities into MCP tools.',
      'Plugin-based setups need a plugin on the site plus a config in every AI app. Hosted connectors replace that with a sign-in.',
      'Most connection failures come from three things: Application Passwords switched off, the Authorization header stripped by the server, or a security plugin blocking the REST API.',
      'WooCommerce works through its own REST API. Elementor layouts and Yoast or Rank Math fields need a plugin on the site.',
    ],
    intro: [
      'Ask an AI assistant to “write a post about our spring sale, add the banner image and schedule it for Friday 9am” and, without a connector, the best it can do is give you text to paste. Connected to WordPress through an MCP server, it can create the draft, upload and attach the image, fill in the SEO title and description, schedule it, and send you the link.',
      'This guide covers what a WordPress MCP server is, every way to connect one today, step-by-step setup for Claude, ChatGPT, Claude Code, Codex and Antigravity, how to keep your site safe, and how to fix the errors people run into most. At the end we explain what we are building at PinPixl to turn all of this into a single sign-in.',
    ],
    sections: [
      {
        title: 'What is a WordPress MCP server?',
        paragraphs: [
          'MCP stands for **Model Context Protocol**. Anthropic published it as an open standard in late 2024, and it has since been adopted by most AI apps, including Claude, ChatGPT, Codex, Claude Code, Cursor, VS Code and Google’s Antigravity.',
          'An MCP server is a list of tools, each with a name, a description and the inputs it accepts: “create a post”, “list products”, “update a page’s meta description”. The AI reads the list, picks the tool that fits your request, and calls it. A WordPress MCP server is simply an MCP server whose tools act on a WordPress site.',
          'Here is what happens when you ask Claude to fix a meta description:',
        ],
        steps: [
          'Claude sees a tool such as `seo-update-meta` in the WordPress MCP server’s list.',
          'It calls the tool with the post ID and the new description.',
          'The MCP server checks the user’s permissions, then makes the change in WordPress, through the REST API or directly in PHP if it runs as a plugin.',
          'The server returns the result, and Claude tells you what changed.',
        ],
        tip:
          'Because MCP is a standard, you set the connector up once and use it from whichever AI app you like. You don’t need a separate plugin for each chatbot.',
      },
      {
        title: 'What you can do with WordPress and AI over MCP',
        paragraphs: [
          'What the AI can do depends on the tools the server offers and the WordPress role of the account it uses. With a full-featured connector, these are typical requests:',
        ],
        table: {
          head: ['Area', 'Example request', 'What it needs'],
          rows: [
            ['Posts and pages', '“Draft a 1,200-word guide from these notes, add headings and save it as a draft.”', 'Editor role, REST API'],
            ['Bulk edits', '“Find every post that still mentions our old phone number and update it.”', 'Editor role, search plus update tools'],
            ['SEO', '“List pages with no meta description and write one for each, under 155 characters.”', 'A plugin that can write Yoast, Rank Math or SEOPress fields'],
            ['Images', '“Find images with no alt text and write alt text based on the post each one appears in.”', 'Media tools; author or editor role'],
            ['WooCommerce', '“Put all winter jackets on 20% sale until Sunday and create a coupon WINTER20.”', 'Shop Manager role, WooCommerce REST API'],
            ['Elementor', '“Change the hero heading on the home page and swap the button link.”', 'A plugin that can read and save Elementor data'],
            ['Upkeep', '“Which plugins have updates? Clear the cache after you update them.”', 'Administrator role'],
          ],
        },
      },
      {
        title: 'Every way to connect AI to WordPress, compared',
        table: {
          head: ['Option', 'Install on your site?', 'Setup effort', 'Best for'],
          rows: [
            ['**WordPress MCP Adapter** (official)', 'Yes: the Adapter plugin', 'Medium to high: developer oriented', 'Developers and plugin authors who want the standard way'],
            ['**WordPress.com connector**', 'No', 'Low', 'Sites hosted on WordPress.com'],
            ['**MCP plugins from WordPress.org**', 'Yes: one plugin', 'Medium: keys and config per AI app', 'Self-hosted sites that want many tools quickly'],
            ['**Hosted connector**', 'No for the basics', 'Low: sign in and paste one address', 'Site owners, agencies, anyone with several sites'],
          ],
        },
        paragraphs: [
          'There is no single right answer. If you build plugins, learn the Adapter, because it is where WordPress is heading. If you run sites and just want results, a hosted connector or a well-maintained plugin gets you there faster.',
        ],
      },
      {
        title: 'How the official WordPress MCP Adapter works',
        paragraphs: [
          'WordPress 6.9 introduced the **Abilities API**, a standard way for WordPress core and plugins to describe what they can do: a name, a description, an input schema and a permission check. The **MCP Adapter**, developed by the WordPress AI team and published on GitHub, exposes those abilities to AI apps as MCP tools. WordPress’s developer blog introduced it in February 2026.',
          'The Adapter’s default server is deliberately small. Rather than listing hundreds of tools, it gives the AI three: one to discover the available abilities, one to read an ability’s details, and one to run it. As more plugins register abilities, they become usable from AI without each plugin shipping its own MCP server.',
          'There are two ways to reach it:',
        ],
        bullets: [
          '**Locally with WP-CLI.** If you develop on your own machine, an AI app can start the server over WP-CLI. This is the simplest route for local development.',
          '**Remotely over HTTP.** For a live site, the server answers at a REST route under `/wp-json/mcp/`. AI apps that only start local servers can reach it through Automattic’s `@automattic/mcp-wordpress-remote` proxy, authenticated with an Application Password.',
        ],
        code: {
          label: 'Example: remote WordPress MCP through the proxy (Claude Desktop, Cursor and similar apps)',
          text: `{
  "mcpServers": {
    "wordpress": {
      "command": "npx",
      "args": ["-y", "@automattic/mcp-wordpress-remote@latest"],
      "env": {
        "WP_API_URL": "https://example.com/wp-json/mcp/mcp-adapter-default-server",
        "WP_API_USERNAME": "ai-assistant",
        "WP_API_PASSWORD": "xxxx xxxx xxxx xxxx xxxx xxxx"
      }
    }
  }
}`,
        },
        tip:
          'The route name depends on the plugin that registers the server. Check the plugin’s settings page or documentation for the exact address, and never put your own login password in this file: use an Application Password.',
      },
      {
        title: 'How to connect Claude, ChatGPT, Claude Code, Codex and Antigravity',
        paragraphs: [
          'If your WordPress MCP server has a **remote address** (an `https://…/mcp` URL), every major AI app can use it. Menu names change often, so treat the paths below as a guide and check your app’s current help pages.',
        ],
        table: {
          head: ['AI app', 'Where to add a remote MCP server'],
          rows: [
            ['**Claude** (claude.ai and Claude Desktop)', 'Settings → Connectors → Add custom connector. Paste the address, then sign in when asked.'],
            ['**ChatGPT**', 'Custom connectors are added in Settings under Apps & Connectors, with developer mode switched on. Availability depends on your plan.'],
            ['**Claude Code**', 'One command in your terminal (below). Run `/mcp` inside Claude Code to sign in.'],
            ['**Codex**', 'One command (below), or an entry in `~/.codex/config.toml`.'],
            ['**Antigravity**', 'Agent panel → MCP servers → manage, then edit the raw config (`mcp_config.json`) and add a `serverUrl` entry.'],
            ['**Cursor / VS Code**', 'Add the URL to the editor’s MCP settings file (`mcp.json`).'],
          ],
        },
        code: {
          label: 'Remote WordPress MCP: terminal and config examples (replace the address with yours)',
          text: `# Claude Code
claude mcp add --transport http wordpress https://mcp.example.com/mcp

# Codex
codex mcp add wordpress --url https://mcp.example.com/mcp

# Antigravity (mcp_config.json)
{
  "mcpServers": {
    "wordpress": { "serverUrl": "https://mcp.example.com/mcp" }
  }
}`,
        },
      },
      {
        title: 'WooCommerce MCP: managing a store with AI',
        paragraphs: [
          'WooCommerce has its own REST API, and it accepts WordPress Application Passwords, so a WordPress MCP server can manage a store without extra plugins. Typical WooCommerce MCP tasks:',
        ],
        bullets: [
          '**Products.** Create and edit products, change regular and sale prices, update stock, assign categories and tags, set images and galleries.',
          '**Orders.** Look up an order by number or customer email, change its status, add an internal note or a note to the customer.',
          '**Coupons.** Create percentage or fixed coupons with an expiry date, a usage limit and a minimum spend.',
          '**Reports.** Revenue, order count, average order value and best-selling products for any date range.',
        ],
        tip:
          'Changing an order to “completed” or adding a customer note can email the customer. A good WooCommerce MCP server marks these tools as needing confirmation, so the AI asks before it acts.',
      },
      {
        title: 'Elementor MCP: editing page-builder layouts with AI',
        paragraphs: [
          'Elementor stores each layout as structured data in post meta, which WordPress’s REST API does not expose for editing. So an Elementor MCP connector needs code on the site. Elementor has introduced its own MCP support, and several third-party plugins add Elementor tools too.',
          'Useful Elementor MCP tools read a page as an outline (each section, container and widget with its ID and a text summary), change one widget’s settings, add or remove widgets, find and replace text across a layout, and create new pages from saved templates. They should save through Elementor’s own document API so revisions are kept and CSS is regenerated; writing raw data straight into the database can leave pages with stale styles.',
        ],
      },
      {
        title: 'Keep your WordPress site safe when AI has access',
        steps: [
          'Create a separate WordPress user for the AI, so every change it makes is labelled with that user in revisions and logs.',
          'Give that user the lowest role that covers the job: Author or Editor for content, Shop Manager for WooCommerce, Administrator only if it must manage plugins and themes.',
          'Connect with an **Application Password** (Users → Profile → Application Passwords), never your own login password. You can revoke it with one click.',
          'Prefer connectors that sign in with OAuth, so you approve access in a browser and nothing secret sits in a config file.',
          'Try large changes on a staging copy first, and keep a recent backup of the live site.',
          'Read what the AI says it is about to delete, publish, email or update before you say yes. Good servers mark those tools as destructive, so the AI app asks you first.',
          'Remove access you no longer use: revoke old Application Passwords and disconnect old connectors.',
        ],
      },
      {
        title: 'Troubleshooting common WordPress MCP errors',
        table: {
          head: ['Symptom', 'Likely cause', 'Fix'],
          rows: [
            ['No “Application Passwords” section on the profile page', 'WordPress only offers them on HTTPS sites (or local development), or a security plugin turned them off', 'Move the site to HTTPS, or re-enable Application Passwords in your security plugin'],
            ['`401 Unauthorized` with a correct password', 'The web server strips the `Authorization` header before PHP sees it, common on some Apache and CGI setups', 'Ask your host to pass the header through, or add the standard `HTTP_AUTHORIZATION` rewrite rule to `.htaccess`'],
            ['`403 Forbidden` or a challenge page', 'A firewall, Cloudflare rule or security plugin blocks REST API calls from servers', 'Allow `/wp-json/` for authenticated requests, or allowlist the connector’s traffic'],
            ['`rest_no_route` (404)', 'Permalinks set to “Plain”, the plugin is inactive, or the route name is wrong', 'Choose any non-plain permalink structure and save; check the plugin’s documented route'],
            ['The AI says it lacks permission', 'The connected user’s role is too low for that tool', 'Use a role that allows the action, or ask for a smaller task'],
            ['Changes don’t show on the site', 'Page or object cache', 'Clear the cache plugin, host cache or CDN after bulk edits'],
          ],
        },
      },
      {
        title: 'What we are building: PinPixl MCP for WordPress',
        paragraphs: [
          'We run PinPixl, a set of free photo, PDF and image-SEO tools. We are now building **PinPixl MCP**, a hosted WordPress MCP connector. It is in development, and here is how it is designed to work:',
        ],
        steps: [
          'Create a PinPixl account and add your site’s address.',
          'WordPress shows its own built-in “Authorize application” screen. Click Approve. No plugin to install and no keys to copy.',
          'Paste one PinPixl MCP address into Claude, ChatGPT, Codex, Claude Code or Antigravity, and sign in.',
          'Ask for what you need: posts, pages, media, menus, users, plugins and WooCommerce all work through WordPress’s own API.',
        ],
        bullets: [
          '**Optional add-on plugin** for what WordPress doesn’t expose: Yoast, Rank Math, SEOPress and All in One SEO fields, Elementor layouts, image-SEO audits, redirects and cache clearing.',
          '**One login for several sites**, which suits agencies and freelancers.',
          '**SEO and Google data in the same connector** later on: Search Console, Analytics, Ads and Business Profile, so the AI can find a problem and fix it in one conversation.',
        ],
        tip:
          'Want early access, or have a site you’d like us to test with? [Get in touch](/contact) and tell us about it.',
      },
    ],
    faqs: [
      {
        q: 'What is a WordPress MCP server?',
        a: 'A connector that exposes WordPress actions, such as creating posts, editing pages, uploading media or updating products, as tools an AI assistant can call through the Model Context Protocol. It lets Claude, ChatGPT, Codex and other AI apps work inside your site instead of only giving advice.',
      },
      {
        q: 'Is there an official WordPress MCP server?',
        a: 'Yes. The WordPress MCP Adapter, from the WordPress AI team, is the official bridge. It exposes abilities registered through the Abilities API, added in WordPress 6.9, as MCP tools. It is free and open source, and aimed mainly at developers.',
      },
      {
        q: 'Can I connect ChatGPT to WordPress?',
        a: 'Yes. ChatGPT can use remote MCP servers as custom connectors with developer mode switched on. Which plans include custom connectors changes over time, so check ChatGPT’s current settings.',
      },
      {
        q: 'Can I connect Claude to WordPress?',
        a: 'Yes. In Claude, add a custom connector with the server’s address. In Claude Code, run `claude mcp add --transport http` with a name and the address. For local servers, Claude Desktop can start them from its config file.',
      },
      {
        q: 'Do I need to install a plugin for a WordPress MCP connection?',
        a: 'For the Adapter and most WordPress.org MCP plugins, yes. Hosted connectors can do most content and WooCommerce work through WordPress’s built-in REST API after you approve access, and only need a plugin for deeper features such as Elementor layouts or SEO plugin fields.',
      },
      {
        q: 'Does a WordPress MCP server work with WooCommerce and Elementor?',
        a: 'WooCommerce, yes: its REST API supports Application Passwords, so products, orders and coupons can all be managed. Elementor needs code on the site, because its layout data is not editable through the standard REST API.',
      },
      {
        q: 'Is it safe to let AI edit my WordPress site?',
        a: 'It is as safe as the account you give it. Use a separate user with a limited role, connect with an Application Password or OAuth, keep backups, and confirm anything that deletes, publishes or emails customers.',
      },
      {
        q: 'Where can I find WordPress MCP projects on GitHub?',
        a: 'The official MCP Adapter lives in the WordPress organisation on GitHub, and there are many community WordPress MCP servers and plugins. Check how recently a project was updated, its license, and what permissions it asks for before installing it on a live site.',
      },
    ],
    tools: ['ai-alt-text', 'image-compressor'],
  },

  /* ───────────────────────── Search Console MCP ───────────────────────── */
  {
    slug: 'google-search-console-mcp-claude-chatgpt',
    title: 'Google Search Console MCP: Connect GSC to Claude, ChatGPT and Claude Code (2026 Guide)',
    metaTitle: 'Google Search Console MCP for Claude & ChatGPT (2026)',
    description:
      'Connect Google Search Console to Claude, ChatGPT, Claude Code or Codex with an MCP server. What it can do, whether an official GSC MCP exists, step-by-step setup, data limits, prompts and fixes for common errors.',
    category: 'AI connectors',
    published: '2026-12-16',
    updated: '2026-12-17',
    answer:
      'A Google Search Console MCP server lets an AI assistant read your own search data, such as queries, clicks, impressions, average position, URL indexing status and sitemaps, and answer questions like “which pages lost clicks this month and why?”. At the time of writing Google does not publish an official Search Console MCP server, so you either run an open-source one with your own Google Cloud credentials, or use a hosted connector that handles the sign-in.',
    takeaways: [
      'A GSC MCP server calls Google’s Search Console API: Search Analytics, URL Inspection and Sitemaps.',
      'Google publishes official MCP servers for Google Analytics and Google Ads, but not, at the time of writing, for Search Console.',
      'Self-hosting needs a Google Cloud project, the Search Console API switched on, and OAuth credentials or a service account.',
      'The most common error is the property name: domain properties are written `sc-domain:example.com`, URL-prefix properties as the full URL with a trailing slash.',
      'Read-only access is enough for analysis. Only grant write access if you want the AI to submit sitemaps.',
    ],
    intro: [
      'Search Console is the most honest SEO data most site owners have. It is Google’s own record of what people searched, which of your pages appeared, and how often they clicked. It is also slow to work with: filtering by page, comparing periods, exporting to a spreadsheet and spotting patterns takes time few people have.',
      'An AI assistant connected to Search Console does that digging for you. This guide explains what a Google Search Console MCP server does, the options available today, how to set one up for Claude, ChatGPT, Claude Code and Codex, the data limits you should know about, and the prompts that give the most useful answers.',
    ],
    sections: [
      {
        title: 'What a Google Search Console MCP server does',
        paragraphs: [
          'An MCP server turns Search Console’s API into tools an AI can call. Most GSC MCP servers offer some version of these:',
        ],
        table: {
          head: ['Tool', 'Search Console API', 'What you get'],
          rows: [
            ['List sites', 'Sites', 'Every property your Google account can access'],
            ['Search analytics', 'Search Analytics', 'Clicks, impressions, CTR and average position by query, page, country, device, date or search appearance'],
            ['Inspect URL', 'URL Inspection', 'Whether a page is indexed, the canonical Google chose, last crawl date, mobile usability and rich-result status'],
            ['Sitemaps', 'Sitemaps', 'Submitted sitemaps, when Google last read them, warnings and errors; optionally submit a new one'],
          ],
        },
      },
      {
        title: 'Prompts that work well with Search Console data',
        bullets: [
          '**Quick wins:** “Show queries where I rank between 8 and 20 with at least 500 impressions in the last 3 months. Which page ranks for each?”',
          '**Lost traffic:** “Compare the last 28 days with the 28 days before. Which pages lost the most clicks, and which queries drove the drop?”',
          '**Low CTR:** “Which pages get lots of impressions but a click-through rate well below others at the same position? Suggest new titles.”',
          '**Cannibalisation:** “Find queries where two or more of my pages both get impressions. Which page should own each query?”',
          '**Indexing:** “Inspect these 10 URLs. Which aren’t indexed, and what reason does Google give?”',
          '**Sitemaps:** “Have my sitemaps been read in the last week? Any errors?”',
          '**Markets:** “Split clicks by country and device. Where am I growing, and where am I losing?”',
          '**Other search types:** “Show image search clicks for my top pages.”',
        ],
        tip:
          'The numbers come from Google; the interpretation comes from the AI. Ask it to show the figures behind each conclusion, and check them before rewriting pages.',
      },
      {
        title: 'Search Console data limits you should know',
        table: {
          head: ['Limit', 'What it means for AI analysis'],
          rows: [
            ['About 16 months of history', 'Year-over-year comparisons work; anything older is gone unless you exported it'],
            ['Recent days are incomplete', 'Data usually settles after two or three days, so don’t judge yesterday'],
            ['Up to 25,000 rows per API request', 'Large sites need paging; good servers handle it for you'],
            ['Rare queries are hidden for privacy', 'Query totals often add up to less than page totals, which is normal'],
            ['Average position is an average', 'Treat it as a trend across many searches, not your rank at one moment'],
            ['URL Inspection has a daily quota per property', 'Inspect your important URLs, not the whole site at once'],
            ['Google Search only', 'No Bing, and no data about AI chat answers'],
          ],
        },
      },
      {
        title: 'Is there an official Google Search Console MCP?',
        paragraphs: [
          'Not at the time of writing (December 2026). Google’s status across its marketing products is mixed:',
        ],
        table: {
          head: ['Product', 'Official MCP server from Google?', 'Notes'],
          rows: [
            ['**Search Console**', 'No', 'Community servers use the public Search Console API'],
            ['**Google Analytics (GA4)**', 'Yes', 'Open source; you run it yourself with your own Google credentials'],
            ['**Google Ads**', 'Yes, from Google’s Ads team', 'Open source; needs a Google Ads developer token, which Google must approve'],
            ['**Business Profile**', 'No', 'Community projects only; API access needs Google’s approval'],
          ],
        },
        tip:
          'Check this again before you decide. Google has been adding MCP support across its products, and an official Search Console server could appear at any time.',
      },
      {
        title: 'How to set up a Search Console MCP server yourself',
        paragraphs: [
          'Open-source Search Console MCP servers are free and powerful. The setup is a one-time job of about 20 to 30 minutes if you have never used Google Cloud:',
        ],
        steps: [
          'Go to the Google Cloud console and create a project, for example “search-console-ai”.',
          'In **APIs & Services → Library**, find the **Google Search Console API** and enable it.',
          'In **APIs & Services → OAuth consent screen**, set up an app. For personal use, keep it in testing and add your own Google account as a test user.',
          'In **Credentials**, create an **OAuth client ID** of type **Desktop app** and download the JSON file.',
          'Install the MCP server you chose and point it at that file. Many servers have a setup command that opens your browser for sign-in.',
          'Add the server to your AI app (examples below), restart the app, and ask it to list your Search Console sites.',
        ],
        code: {
          label: 'Example with the open-source search-console-mcp package',
          text: `# One-time sign-in (opens your browser)
npx search-console-mcp setup

# Claude Desktop, Cursor or Antigravity config
{
  "mcpServers": {
    "search-console": { "command": "npx", "args": ["search-console-mcp"] }
  }
}

# Claude Code
claude mcp add search-console -- npx search-console-mcp`,
        },
        tip:
          'Only install MCP servers you trust: they run on your computer with access to your Google data. Check the project’s license, recent activity and what scopes it asks for.',
      },
      {
        title: 'Service account setup for servers and automations',
        paragraphs: [
          'If the MCP server runs on a server rather than your laptop, a **service account** avoids the browser sign-in:',
        ],
        steps: [
          'In Google Cloud, go to **IAM & Admin → Service Accounts** and create one.',
          'Create a JSON key for it and store it securely. Anyone with the key can read your data.',
          'In Search Console, open **Settings → Users and permissions**, click **Add user**, paste the service account’s email address and give it **Restricted** permission for read-only access.',
          'Point the MCP server at the key file, usually through an environment variable.',
        ],
      },
      {
        title: 'Fixing common Search Console MCP errors',
        table: {
          head: ['Error', 'Cause', 'Fix'],
          rows: [
            ['“User does not have sufficient permission for site”', 'Wrong property name, or the account was never added', 'Use `sc-domain:example.com` for a domain property, or the exact URL with trailing slash (`https://www.example.com/`) for a URL-prefix property'],
            ['“Search Console API has not been used in project”', 'The API is not enabled in your Google Cloud project', 'Enable the Google Search Console API, wait a few minutes, retry'],
            ['`access_denied` during sign-in', 'Your account is not a test user on the OAuth consent screen', 'Add it as a test user, or publish the app'],
            ['Sign-in expires every week', 'OAuth apps in testing get short-lived refresh tokens', 'Publish the app, or use a service account'],
            ['Quota exceeded', 'Too many URL Inspection calls in a day', 'Inspect fewer URLs, spread work across days'],
            ['Empty results for recent dates', 'Data not finalised yet', 'End the date range three days ago'],
          ],
        },
      },
      {
        title: 'Adding Google Analytics and Google Ads to the same AI',
        paragraphs: [
          'Search Console tells you how people found you; Google Analytics tells you what they did next. Connect both and the AI can answer “which pages bring organic visitors who actually sign up?”. Google’s official GA4 MCP server, or a community server that covers both, makes that possible.',
          'Google Ads adds paid search: “which keywords do we pay for that already rank organically in the top three?” is a classic budget saver. Google Ads MCP servers need a developer token from Google, which takes an application and review.',
        ],
      },
      {
        title: 'Keep your Search Console data private',
        bullets: [
          'Use read-only scopes unless you want the AI to submit sitemaps.',
          'Check which Google account you sign in with: the AI can see every property that account can see, including clients’ sites.',
          'Store OAuth tokens and service account keys outside shared folders and code repositories.',
          'Remove access you no longer use at myaccount.google.com under **Security → Your connections to third-party apps & services**.',
          'Remember that whatever the AI reads is sent to the AI provider as part of the conversation. Check your plan’s data settings if that matters for client work.',
        ],
      },
      {
        title: 'What we are building: one sign-in for Search Console, Analytics, Ads and Business Profile',
        paragraphs: [
          'Alongside our WordPress connector, we are building a PinPixl connector for Google data: **Search Console, Google Analytics, Google Ads and Google Business Profile** behind one sign-in, usable from Claude, ChatGPT, Codex, Claude Code and Antigravity. No Google Cloud project, no JSON keys, no local install.',
          'The point is that it sits next to your website. Ask “which pages lost clicks? Fix their titles”, and the same conversation reads Search Console and updates the pages in WordPress.',
          'It is in development. The Google part comes after the WordPress connector, because Google reviews apps that ask for access to this data before they can open to the public. [Get in touch](/contact) if you want to try it early.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What is a Google Search Console MCP server?',
        a: 'A connector that gives an AI assistant access to your Search Console data through the Model Context Protocol. The AI can then pull clicks, queries, positions, indexing status and sitemap reports, and answer questions about them in plain language.',
      },
      {
        q: 'Is there an official Google Search Console MCP?',
        a: 'Not at the time of writing (December 2026). Google publishes official MCP servers for Google Analytics and Google Ads, but Search Console connectors are community projects that use Google’s public Search Console API.',
      },
      {
        q: 'How do I connect Search Console to Claude?',
        a: 'Install a Search Console MCP server, sign in with your Google account, then add the server to Claude Desktop’s config or run `claude mcp add` in Claude Code. A hosted connector skips the install: you add its address as a custom connector and sign in.',
      },
      {
        q: 'Can ChatGPT read my Google Search Console data?',
        a: 'Yes, through a remote MCP server added as a custom connector in ChatGPT with developer mode on. ChatGPT cannot start local servers, so a server that only runs on your computer won’t work there.',
      },
      {
        q: 'Does a GSC MCP server work with Claude Code and Codex?',
        a: 'Yes. Both can run local MCP servers and connect to remote ones. In Claude Code use `claude mcp add`; in Codex use `codex mcp add` or edit `~/.codex/config.toml`.',
      },
      {
        q: 'Do I need a Google Cloud project?',
        a: 'To self-host, yes: you create OAuth credentials or a service account in your own project. Hosted connectors use their own Google-verified app, so you just sign in and approve access.',
      },
      {
        q: 'Is it safe to connect Search Console to AI?',
        a: 'With read-only access, the connector can read your performance data but cannot change your site or Search Console settings. You can revoke access from your Google account at any time.',
      },
      {
        q: 'Is a Search Console MCP server free?',
        a: 'The Search Console API is free within Google’s quotas, and many open-source servers are free. Hosted connectors usually charge, because they run the servers and handle Google’s verification for you.',
      },
    ],
    tools: [],
  },

  /* ───────────────────────── SEO MCP ───────────────────────── */
  {
    slug: 'seo-mcp-servers-explained',
    title: 'SEO MCP Servers: The Best Ways to Give Claude and ChatGPT Real SEO Data (2026)',
    metaTitle: 'Best SEO MCP Servers for Claude & ChatGPT (2026)',
    description:
      'SEO MCP servers connect Claude, ChatGPT, Claude Code and Codex to real SEO data: Search Console, keyword volumes, rankings, backlinks, site audits and WordPress. How to choose one, setup examples, workflows and prompts.',
    category: 'AI connectors',
    published: '2026-12-16',
    updated: '2026-12-17',
    answer:
      'An SEO MCP server connects an AI assistant to SEO data or tools through the Model Context Protocol, so it answers with your real numbers instead of generic advice. There are four useful kinds: your own data (Search Console, Google Analytics), market data (keyword volumes, rankings and backlinks from providers such as DataForSEO, Semrush or Ahrefs), site audits, and your CMS so the AI can apply fixes. The best setup combines them, so the AI can find a problem, check it, and fix it in one conversation.',
    takeaways: [
      'Without data, an AI can only repeat general SEO advice. An SEO MCP server gives it your numbers.',
      'Your own Search Console and Analytics data is free. Keyword, ranking and backlink data almost always costs money per request or needs a paid plan.',
      'Several large SEO platforms now offer official MCP connectors, usually on paid plans. DataForSEO publishes an open-source MCP server for its pay-as-you-go API.',
      'Check whether a connector can only read or can also change your site, and how it bills, before you connect it.',
      'AI can speed up SEO work a lot, but publishing large amounts of unreviewed AI content risks Google’s spam policies on scaled content.',
    ],
    intro: [
      'Ask an AI chatbot “how do I rank higher?” and you get a list you could find in any blog post: write good content, build links, improve speed. Ask the same question with your Search Console data, a keyword database and your website connected, and it can tell you which page, which query and what to change, and then make the change.',
      'That is what SEO MCP servers are for. This guide explains the kinds of SEO MCP server, how to choose one, how to set up a few popular options in Claude, Claude Code and Codex, real workflows and prompts, and the limits worth knowing before you hand SEO work to an AI.',
    ],
    sections: [
      {
        title: 'What is an SEO MCP server?',
        paragraphs: [
          'MCP (Model Context Protocol) is the open standard AI apps use to call outside tools. An **SEO MCP server** offers SEO-specific tools, such as “get search volume for these keywords”, “show my Search Console clicks by page” or “crawl this URL”, that Claude, ChatGPT, Codex, Claude Code, Cursor or Antigravity can use while answering you.',
          'The AI decides which tools to call and in what order. Ask “why did my blog traffic drop?” and a well-connected AI might pull Search Console data, find the pages that lost clicks, look up who now ranks above you, and crawl your page to compare. You see one answer; behind it are a dozen tool calls.',
        ],
      },
      {
        title: 'The four kinds of SEO MCP server',
        table: {
          head: ['Kind', 'What it gives the AI', 'Examples', 'Typical cost'],
          rows: [
            ['**Your own data**', 'Clicks, queries, positions, indexing, visits, conversions', 'Search Console MCP servers, Google’s GA4 MCP', 'Free (Google API quotas)'],
            ['**Market data**', 'Search volume, keyword difficulty, SERPs, competitors, backlinks', 'DataForSEO, Semrush, Ahrefs, SE Ranking connectors', 'Paid: per request or subscription'],
            ['**Site audits**', 'Titles, descriptions, headings, broken links, canonicals, structured data, speed', 'Crawler-based MCP servers, PageSpeed Insights API', 'Free to low'],
            ['**Your CMS**', 'Write access to fix things: titles, meta, alt text, redirects, internal links', 'WordPress MCP servers', 'Free to subscription'],
          ],
        },
        paragraphs: [
          'Each kind is useful alone. Together they close the loop from diagnosis to fix. Our guides to [Search Console MCP](/blog/google-search-console-mcp-claude-chatgpt) and [WordPress MCP](/blog/wordpress-mcp-connect-claude-chatgpt) cover the first and last kinds in detail.',
        ],
      },
      {
        title: 'How to choose the best SEO MCP server for you',
        bullets: [
          '**Start from the question you ask most.** “Why did traffic drop?” needs Search Console. “What should we write next?” needs keyword data. “What is broken?” needs a crawler.',
          '**Read or write.** Know whether the connector can change anything. Write access is powerful but deserves a backup and a review step.',
          '**Data source and freshness.** Ask where volumes and rankings come from and how often they update. Different providers often disagree, sometimes by a lot.',
          '**Billing.** Market data is usually billed per request. An AI that runs fifty lookups to answer one question can spend more than you expect. Look for usage limits or cost estimates.',
          '**Sign-in method.** OAuth, where you approve access and can revoke it, is safer than pasting an API key or password into a config file.',
          '**Remote or local.** Remote servers (an `https://…/mcp` address) work in Claude, ChatGPT, Codex, Claude Code and Antigravity. Local servers need a desktop app or code editor, and ChatGPT can’t use them.',
          '**Tool count.** More tools isn’t always better: very long tool lists can confuse the AI and fill its memory. Focused servers often give better answers.',
        ],
      },
      {
        title: 'Example setup: DataForSEO MCP in Claude Code and Codex',
        paragraphs: [
          'DataForSEO sells SEO data (SERPs, keyword volumes, backlinks, on-page checks) through a pay-as-you-go API and publishes an open-source MCP server for it. It is a good example of a market-data SEO MCP: one server, a very wide range of data, billed per request.',
        ],
        code: {
          label: 'Running the DataForSEO MCP server locally (use your own API login)',
          text: `# Claude Code
claude mcp add dataforseo \\
  -e DATAFORSEO_LOGIN=your_api_login \\
  -e DATAFORSEO_PASSWORD=your_api_password \\
  -- npx -y dataforseo-mcp-server@latest

# Codex (~/.codex/config.toml)
[mcp_servers.dataforseo]
command = "npx"
args = ["-y", "dataforseo-mcp-server@latest"]
env = { DATAFORSEO_LOGIN = "your_api_login", DATAFORSEO_PASSWORD = "your_api_password" }`,
        },
        tip:
          'Keep API passwords out of shared files and code repositories. For a team, a hosted connector with OAuth sign-in is safer than everyone pasting the same key.',
      },
      {
        title: 'SEO workflows that work well with MCP',
        paragraphs: ['**1. Recover pages that are losing traffic**'],
        steps: [
          'Search Console: find pages that lost the most clicks over the last 28 days compared with the previous 28.',
          'Market data: check whether their main queries are shrinking, or whether new competitors now rank above you.',
          'Audit: fetch each page and compare it with the pages that outrank it: depth, freshness, structure, speed.',
          'CMS: update the content, title and description, and add internal links from related posts.',
          'Four weeks later: check Search Console again to see whether clicks recovered.',
        ],
      },
      {
        title: 'More SEO workflows: content gaps, technical fixes and local SEO',
        bullets: [
          '**Content gap to brief.** “Find keywords my top three competitors rank for that I don’t, group them by topic, and write a brief for the biggest group.” Needs market data.',
          '**Striking-distance keywords.** “Show queries where I rank 8 to 20 with real impressions, and suggest one change per page to move up.” Needs Search Console, ideally plus your CMS.',
          '**Technical clean-up.** “Crawl my site, list pages with missing titles, duplicate descriptions or broken internal links, and fix the titles and descriptions in WordPress.” Needs an audit tool plus your CMS.',
          '**Internal linking.** “For each new post this month, find three older posts that should link to it, and add the links.” Needs your CMS.',
          '**Local SEO.** “Compare my Google Business Profile categories and reviews with the top three businesses in the map pack.” Needs Business Profile and local SERP data.',
        ],
      },
      {
        title: 'SEO MCP prompts you can copy',
        bullets: [
          '“Using Search Console, list my 20 pages with the most impressions and a CTR under 2%. For each, suggest a better title under 60 characters.”',
          '“Get search volume and difficulty for these 30 keywords in the US and UK. Group them by intent and tell me which three to target first.”',
          '“Who ranks in the top 10 for ‘best project management software for small teams’? What do the top three pages have that mine doesn’t?”',
          '“Check this URL for title, description, canonical, headings, structured data and image alt text. List problems in order of impact.”',
          '“Find every image on my site without alt text and write alt text based on the surrounding content. Show me ten before you save any.”',
        ],
      },
      {
        title: 'Yoast and Rank Math: what an AI can and can’t change',
        paragraphs: [
          'Most WordPress sites store SEO titles and descriptions in a plugin such as Yoast SEO, Rank Math, SEOPress or All in One SEO. Neither WordPress nor these plugins let outside apps write those fields through WordPress’s standard REST API by default; Yoast, for example, shows its output in the REST API but doesn’t accept changes there.',
          'So a CMS-side SEO MCP needs a small plugin on the site that knows each SEO plugin’s storage. When you compare WordPress MCP servers, check that they write to the SEO plugin you actually use. Otherwise the AI may “update” a title that your theme never shows.',
        ],
      },
      {
        title: 'Image SEO: the easiest win most sites miss',
        paragraphs: [
          'Image search and image results inside web search bring real traffic, and the basics are simple: descriptive filenames, useful alt text and sensible file sizes. Most media libraries have hundreds of images with none of that.',
          'An AI connected to your site can list every image missing alt text, flag filenames like `IMG_4012.jpg` and find files over a few hundred kilobytes, then fix them in bulk. You can try the same idea one image at a time with our free [AI Alt Text Generator](/ai-alt-text-generator), and shrink heavy files with the [Image Compressor](/image-compressor).',
        ],
      },
      {
        title: 'Limits and risks of doing SEO with AI',
        bullets: [
          '**AI can be confidently wrong.** Ask it to show the numbers behind each conclusion, and spot-check a few.',
          '**Data providers disagree.** Search volumes and difficulty scores are estimates and vary between providers. Use them to compare keywords, not as exact counts.',
          '**Costs add up.** Set limits on paid data tools, especially when an AI runs long tasks on its own.',
          '**Scaled content is a spam risk.** Google’s spam policies cover mass-producing pages mainly to manipulate rankings, however they are made. Use AI to help write useful pages, and have a person review what gets published.',
          '**Keep a human in charge of priorities.** The AI can do the legwork; you decide what matters for your business and your readers.',
        ],
      },
      {
        title: 'What we are building: PinPixl MCP',
        paragraphs: [
          'PinPixl MCP puts these pieces behind one sign-in: your WordPress site (content, SEO plugin fields, images, WooCommerce, Elementor), site audits, keyword and ranking data, and Google Search Console, Analytics, Ads and Business Profile. Paste one address into Claude, ChatGPT, Codex, Claude Code or Antigravity, and the AI can see the data and act on it.',
          'We are building it in stages, starting with WordPress. Nothing is publicly available yet. [Contact us](/contact) if you want early access or have a site you’d like us to test with.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What is an SEO MCP server?',
        a: 'A connector that gives an AI assistant access to SEO data or tools through the Model Context Protocol, so it can look up real numbers, such as rankings, search volumes or your Search Console clicks, and in some cases make changes to your site.',
      },
      {
        q: 'What is the best SEO MCP server?',
        a: 'It depends on the question you ask most. For your own traffic, a Search Console MCP. For keyword and competitor research, a market-data connector such as DataForSEO, Semrush or Ahrefs. For fixing issues, a WordPress or other CMS connector. Most people get the most value from combining your own data with one market-data source and CMS access.',
      },
      {
        q: 'Are SEO MCP servers free?',
        a: 'Connecting your own Search Console and Analytics data can be free. Keyword volumes, competitor rankings and backlink data almost always cost money, either per request or through a paid plan.',
      },
      {
        q: 'Can I use an SEO MCP server with Claude Code?',
        a: 'Yes. Claude Code can run local MCP servers and connect to remote ones. Add one with `claude mcp add`, then run `/mcp` inside Claude Code to check it is connected or to sign in.',
      },
      {
        q: 'Does ChatGPT support SEO MCP servers?',
        a: 'Yes, remote ones. Add the server’s address as a custom connector in ChatGPT with developer mode on. Local servers that run on your computer only work in desktop apps and code editors.',
      },
      {
        q: 'Can an AI do my SEO for me with an MCP connector?',
        a: 'It can do much of the legwork: finding problems, pulling data, drafting fixes and applying routine changes. It still needs you to set priorities, check its conclusions and review what gets published.',
      },
      {
        q: 'Is there a Google SEO MCP?',
        a: 'Google publishes official MCP servers for Google Analytics and Google Ads. At the time of writing there is no official Search Console MCP; community servers use Google’s public Search Console API instead.',
      },
      {
        q: 'Where can I find SEO MCP servers on GitHub?',
        a: 'Many SEO MCP servers are open source on GitHub, including DataForSEO’s official server and community Search Console servers. Check the license, how recently it was updated, and what access it asks for before you connect it to client data.',
      },
    ],
    tools: ['ai-alt-text', 'image-compressor'],
  },
];
