# Sarah Kat

Static professional website based on the original Sarah Kat design. Deploy `dist` as static assets. No build step. Images and font files currently use the existing public Sarah Kat Worker as an asset host; keep that deployment active until assets are migrated. Consultation and contact forms POST to /api/forms. Set RESEND_API_KEY as a Cloudflare runtime secret, never in Git. The Worker uses Resend to deliver submissions to sarah.kat@halcyonliterary.com. Basic honeypot and origin checks are included; configure additional rate limiting or Turnstile for production abuse protection. Unapproved testimonial drafts are excluded. Existing noindex directives retained pending launch approval.

Local preview: `python -m http.server 8000 --directory dist`.
