# AccessLens AI

> See who your content leaves behind.

AccessLens AI reviews public-facing information through five access perspectives and turns confusing barriers into clear, practical improvements.

![AccessLens AI dashboard](assets/screenshots/accesslens-dashboard.png)

## Why this project exists

Public notices, applications, and service pages often make sense to the team that wrote them while creating very different experiences for the people who need them.

AccessLens makes those differences visible before publishing. It does not wait for a user to ask the right question in a chat. It provides a repeatable review that teams can share, discuss, and act on.

## Five access perspectives

- **Plain language:** reading effort, jargon, and sentence density
- **Low vision:** scanability and visually difficult text patterns
- **Screen readers:** meaningful link wording, structure, and format dependence
- **English learners:** ambiguous dates, indirect wording, and missing help
- **Mobile and low data:** buried actions and information that is difficult to scan on a small screen

## What the MVP does

- Reviews pasted public-facing content in the browser
- Lets reviewers include or exclude individual access perspectives
- Explains who each barrier may affect and why
- Gives a specific, plain-language fix for every finding
- Builds an access profile instead of relying on one vague score
- Produces a clearer wording suggestion that can be copied and refined
- Includes realistic public-service, community-event, and application examples

## How it works

1. Paste the content you plan to publish.
2. Choose the access perspectives that matter for the review.
3. Run the access check.
4. Review the barrier, the affected experience, and the suggested fix.
5. Compare the original with the clearer version.

## What makes it different

AccessLens is not a general question-and-answer chatbot. Its product is a structured access review: the same message, examined consistently through several human experiences, with evidence a team can use before publication.

## Current boundaries

This first release uses transparent local checks and does not crawl live websites, inspect visual contrast from a URL, or connect to an AI model. It is not a WCAG certification tool and does not replace testing with disabled people or qualified accessibility specialists.

## Run locally

You need Node.js 22 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

Then open the local address shown in the terminal.

## Quality checks

```bash
pnpm lint
pnpm test
```

## Roadmap

- Add URL and HTML inspection
- Measure headings, links, forms, contrast, and keyboard structure
- Add optional model-assisted rewrites through a protected server connection
- Support multilingual reviews and localized date guidance
- Export shareable reports for content and service teams
- Add human evaluation with accessibility practitioners

## Privacy

The current analyzer runs in the browser. Entered text is not uploaded or stored by AccessLens AI.

## License

[MIT](LICENSE)
