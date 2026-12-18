# Technology marks

The SVG files in this directory are official technology marks. They are used
only to identify the technologies listed on this portfolio; all marks remain
the property of their respective owners. Inclusion does not imply endorsement.

## Sources

- [Devicon](https://devicon.dev/) — MIT License.
  Source: [github.com/devicons/devicon](https://github.com/devicons/devicon).
  Original SVGs fetched from the `master` branch:
  `python`, `cplusplus`, `fastapi`, `postgresql`, `docker`, `amazonwebservices`,
  and `linux`.
- [Simple Icons](https://simpleicons.org/) — CC0 1.0 Universal.
  Source: [github.com/simple-icons/simple-icons](https://github.com/simple-icons/simple-icons).
  Pinned package version: `simple-icons@15.0.0`.
  SVGs used: `langchain`, `langgraph`, and `github`.

## Regenerating

The marks are fetched from the sources above by:

```bash
node scripts/fetch-logos.mjs
```

The script writes `public/logos/<id>.svg` only when the response is HTTP 200
and begins with `<svg`. Do not redraw, trace, approximate, or generate any of
these marks by hand.

Product names and logos are trademarks or registered trademarks of their
respective owners.
