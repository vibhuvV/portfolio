---
title: "A dashboard filter is a link waiting to happen"
description: "Build shareable dashboard views with URL-backed filters, validated parameters, and browser history that restores the view when someone hits the Back button."
datetime: "2026-12-09"
---

“Open the jobs dashboard, switch to failed runs, and go to page three.” That message is a navigation bug in disguise. The sender already has the view they want. A link should let the recipient open that same view, subject to their own permissions.

For a jobs dashboard, start with a URL you can read out loud:

```text
/jobs?status=failed&status=queued&page=3
```

The useful distinction is between filters someone has **applied** and filters they're still editing. The URL holds the applied view. Local state is a fine place for draft input or an open filter panel.

## Give the URL a small parser

Treat query parameters as input. A bookmarked URL might contain a status removed last year or a page number someone typed by hand. Decide which values you accept and what to do with the rest.

```ts
const STATUSES = ["queued", "running", "failed"] as const;
type Status = (typeof STATUSES)[number];

function isStatus(value: string): value is Status {
  return STATUSES.some((status) => status === value);
}

function readJobFilters(params: URLSearchParams) {
  const statuses = [...new Set(params.getAll("status").filter(isStatus))].sort();
  const rawPage = params.get("page") ?? "";
  const page = /^\d+$/.test(rawPage) ? Number(rawPage) : 1;

  return {
    statuses,
    page: Number.isSafeInteger(page) && page >= 1 ? page : 1,
  };
}
```

Repeated parameters let `getAll("status")` read every selected value. Sorting and deduplicating matters here because selection order has no meaning. Both `?status=queued&status=failed` and `?status=failed&status=queued` describe the same filter. Use the normalized values when building a cache key. [MDN's URLSearchParams reference](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams)

Use that parser in the route loader and in any UI that displays the applied state. A syntactically valid page number can still fall outside the result set. Decide how to handle that once the loader knows the total. And because query strings are routinely copied, logged, and bookmarked, avoid putting secrets or sensitive search text in them.

## Make Back take you somewhere useful

In React Router, updating search parameters causes a navigation. Apply the filters and reset pagination in a single call. Otherwise, you can briefly request the old page of the new results or create history entries that don't correspond to a view anyone meant to visit. [React Router's useSearchParams reference](https://api.reactrouter.com/v7/functions/react-router.useSearchParams.html)

```tsx
const [searchParams, setSearchParams] = useSearchParams();

function applyStatuses(selected: Status[]) {
  const current = readJobFilters(searchParams);
  const nextStatuses = [...new Set(selected)].sort();

  if (
    current.statuses.length === nextStatuses.length &&
    current.statuses.every((status, index) => status === nextStatuses[index])
  ) return;

  const next = new URLSearchParams(searchParams);
  next.delete("status");
  next.delete("page"); // The omitted default is page 1.

  for (const status of nextStatuses) {
    next.append("status", status);
  }

  setSearchParams(next, { preventScrollReset: true });
}
```

An explicit **Apply** action should push a history entry so Back restores the previous filters and page. If a search box updates live as someone types, debounce the update and consider `replace: true` for the intermediate values. Replacement avoids one history entry per edit, but it also discards the current entry. Keep an explicit Apply step if users need to go Back to the previous search in one move.

Keep the update atomic. React Router's search-param callback does not queue updates like React state, so two separate calls in the same tick can overwrite one another. Copying the current parameters before editing also preserves unrelated state, such as the selected dashboard tab.

## Test the link without the sender there

Open a filtered URL in a fresh browser tab, where no component state can fill in a missing filter. Verify the controls and results agree. Then change a filter from page three, confirm it moves to page one, and use Back to recover page three. Add an unknown status and a repeated value to the URL and check how each is handled.

That sequence tells you more than a test that only clicks a checkbox. It checks the property that makes the feature useful to a second person: the URL can reconstruct the view on its own.
