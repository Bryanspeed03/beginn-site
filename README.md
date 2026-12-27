# beginn.me

My personal site. Plain HTML and CSS, no framework, hosted on my own AWS server.

Live at [beginn.me](https://beginn.me).

## How it runs

| Part | What it does |
| --- | --- |
| Route 53 | DNS for beginn.me |
| EC2 (Ubuntu, Elastic IP) | The server |
| Nginx | Serves the pages |
| Certbot (Let's Encrypt) | HTTPS |
| fail2ban | Blocks bots that scan SSH and web traffic |
| CloudWatch + SNS | Emails me if the server goes down or CPU stays high |

## How a deploy works

1. I push to `main`.
2. GitHub Actions logs in to AWS with OIDC, so no AWS keys are stored in GitHub.
3. It sends a command to the server through AWS Systems Manager.
4. The server pulls the latest code and Nginx serves it.

The workflow is in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

## Pages

- `/` home
- `/work` projects, experience and resume
- `/cards` Bryan's Card World, my trading card business
- `/gaming` what I play and my PC build
- `/work/this-website` and `/work/ssh-log-analyzer` one page per project

## Where things are

- `assets/site.css` every color, size and animation, for all pages
- `assets/site.js` the top bar, page changes and the light/dark button
- `assets/theme.js` remembers light or dark before the page draws

After changing a file in `assets/`, change the `?v=` number in the HTML pages so browsers fetch the new one.

To add a project, copy a row in `work/index.html` and put its page in `work/project-name/index.html`.
Spots marked `LATER` in the HTML are waiting for photos or text.

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.
