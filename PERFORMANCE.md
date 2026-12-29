# GreenNest performance checks

## Local production preview

The storefront was measured in the in-app browser against a local Vite production preview. A temporary measurement overlay recorded the time until the main heading appeared and the hero image and two animation frames were ready. It was removed after testing.

| Build | Heading ready | Hero and frame ready |
| --- | --- | --- |
| Before splitting pages | 146, 48, 40 ms | 226, 75, 75 ms |
| After splitting pages | 65, 50, 39 ms | 100, 74, 72 ms |

The first run and subsequent reloads had different cache conditions. These are local observations, not a controlled speed comparison or a guarantee for real visitors. The first browser navigation recorded first contentful paint at 172 ms before the change and 92 ms after it. Reloads did not expose that metric.

The vendor dashboard, admin dashboard and profile page now load on demand. The home hero is marked as high priority and secondary images are loaded lazily. The local preview also confirmed that the three deferred pages render.

## Repeat the bundle check

From the project folder run

```sh
npm run performance
```

This builds the project and reports the entry JavaScript and initial CSS sizes before and after gzip compression. It fails if the entry JavaScript exceeds 100 KiB gzip or initial CSS exceeds 12 KiB gzip. These budgets exclude images and deferred page files. They are useful for catching growth in the initial bundle.

For a browser check, run `npm run build`, then `npm run preview`. Open the address printed in the terminal and use the browser's performance tools to record a page reload. Test with a representative mobile device and network before judging the three-second target for a deployed site. A local functional test sent 12 simultaneous requests for the same slot and accepted one. This does not establish throughput or capacity on a deployed system.
