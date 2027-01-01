# Night City for Dryn-23

Open [preview.html](./preview.html) from a local checkout. It works offline and uses the same SVGs and picture sources as [README.md](./README.md). Resize the window to see the phone layout at 700 pixels or narrower. Turn on reduced motion in the operating system to see the still views.

## Local builds

Use Node.js 22 or newer from the repository root. The generator has no package dependencies, so no install step is needed.

| Command | Result |
| --- | --- |
| `npm run render` | Rebuild the profile from the saved public snapshot, including the embedded avatar. |
| `npm test` | Run the offline data, layout, link, motion, and reproducibility checks. |
| `npm run refresh:public` | Get the public calendar, account, avatar and repository data directly from GitHub without a token. |
| `npm run refresh` | Use GitHub GraphQL with `GITHUB_TOKEN` supplied in the process environment. |
| `npm run verify:github` | Send only the generated README section to [GitHub’s Markdown renderer](https://docs.github.com/en/rest/markdown/markdown) and check the returned HTML. This does not create a commit. |

The signed-out option uses the exact counts from [GitHub’s calendar](https://github.com/users/Dryn-23/contributions) and the public REST API. If GitHub changes the calendar HTML or rate limits a request, an incomplete fetch will fail before replacing the saved files. Try the GraphQL build or use `npm run render` to keep working offline. Never put a token in a command, configuration file, preview, or commit. Use a secret manager for local GraphQL builds.

## Customize the profile

1. Edit [profile.json](./profile.json) to change the display name, role, project text, technology labels or language mapping. Keep the project IDs aligned with the illustration functions in [projects.mjs](./scripts/projects.mjs).
2. Use the exact repository name under the account in each `repository` field. Only a matching public repository from the latest GitHub response gets a link. Unlisted projects show **Private Project**. That badge is a display convention. A signed-out 404 cannot establish whether a repository is private, renamed or missing.
3. Run `npm run render` after text changes. Refresh from GitHub if the login, repository names or project visibility changed. Run `npm test` and reopen the preview.
4. Put any extra Markdown outside the `night-city:start` and `night-city:end` comments. The generator only replaces content between them. The [previous README](./docs/README.original.md), original GIFs, and contribution-snake workflow remain in the repository.

## How the figures work

- The city uses the latest 365 UTC dates, including the refresh date. Each lot contains its date, count and height. Dates run left to right in rows of 31, from the far street to the near street. The newest date is at the front right. Dark tiles have zero contributions. A logarithmic height scale keeps quieter days visible alongside spikes. Equal counts have equal heights within a snapshot.
- Contributions sum those 365 daily counts. Active days count the dates with at least one contribution. The native GitHub graph may also display extra days to fill its first week.
- Repositories and received stars cover public repositories owned by the account, including forks. Followers come directly from GitHub. The generator requests no private repository names or code.
- When [GitHub reports language bytes](https://docs.github.com/en/graphql/reference/repos) for public, non-fork repositories, the chart uses their combined byte totals. With more than four languages, the chart groups everything after the top three under **Other**. Without any bytes, it shows the explicitly listed project languages with project names and no percentages.
- Snapshot data and all 14 generated SVGs live under [assets/night-city](./assets/night-city). Each SVG embeds its own artwork and CSS. The README needs no browser scripts, fonts, external stats service, or paid template. The `#still` source disables animation even when the browser does not pass motion preferences into embedded SVGs.

## Enable daily updates after review

1. Review the preview and the local changes before publishing. Include the scripts, tests, configuration, workflow, generated assets, preview, README and documentation in the default branch of `Dryn-23/Dryn-23`.
2. Enable Actions for the repository. [Refresh Night City](./.github/workflows/night-city.yml) uses GitHub’s [automatic workflow token](https://docs.github.com/en/actions/tutorials/authenticate-with-github_token) and requests `contents: write` to commit the generated files. No personal secret is required. The default branch must allow the workflow’s normal push. If branch rules require review, use the repository’s review process for updates.
3. In **Actions → Refresh Night City**, run the workflow on the default branch to check the first authenticated refresh. It also runs [daily at 02:17 UTC](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule). GitHub can delay scheduled jobs. A failed fetch or test prevents a push.
4. Check the [profile](https://github.com/Dryn-23) signed out after publication. Confirm the avatar, seven panels, statistics and project badges load. Switch the system motion preference and check a phone-sized viewport. The Markdown API can verify markup before publication, while GitHub’s hosted asset URLs require the files to exist on the published branch.
