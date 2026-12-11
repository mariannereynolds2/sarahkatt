# Sarah Kat — Digital Publishing & Book Marketing

Professional portfolio and publishing insights website. Static HTML, CSS, JavaScript and locally hosted assets are in `dist/`.

## Local preview

```sh
python -m http.server 8000 --directory dist
```

Open http://localhost:8000.

## Cloudflare Pages

Connect the GitHub repository to Cloudflare Pages. Use the `main` production branch, no framework preset or build command, and `dist` as the output directory. The `.openai/hosting.json` manifest is for the original Sites deployment and is not required by Cloudflare.

The current enquiry and consultation forms open an email draft. Cloudflare Pages Functions and Resend email delivery are not yet connected. Keep email API keys in server-side environment secrets, never in Git or browser JavaScript.
