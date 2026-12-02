import type { Game } from "./games";

export function catalogGenres(catalog: readonly Game[]) {
  return [...new Set(catalog.map((game) => game.genre))];
}

type CatalogFilters = {
  query?: string | null;
  genre?: string | null;
  maxPrice?: number;
  sort?: string | null;
};

const sortGames: Record<string, (a: Game, b: Game) => number> = {
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
  rating: (a, b) => Number(b.rating) - Number(a.rating),
  discount: (a, b) => a.price / a.original - b.price / b.original,
};

function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]|['’]/gu, "").toLowerCase();
}

export function filterGames(
  catalog: readonly Game[],
  { query, genre, maxPrice = Infinity, sort }: CatalogFilters,
) {
  const search = normalizeSearch(query?.trim() ?? "");
  const results = catalog.filter(
    (game) =>
      (!genre || genre === "All games" || game.genre === genre) &&
      game.price <= maxPrice &&
      (!search || normalizeSearch(game.title + " " + game.genre).includes(search)),
  );
  if (sort && Object.hasOwn(sortGames, sort)) results.sort(sortGames[sort]);
  return results;
}
