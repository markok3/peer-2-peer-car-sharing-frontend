// Public API of the favourites feature (backend module `favourites`): the heart on car cards, map popups and car
// pages, and the renter's Favourites page.
export { FavouriteButton } from "./components/FavouriteButton";
export { FavouritesSkeleton } from "./components/FavouritesSkeleton";
export { FavouritesView } from "./components/FavouritesView";
export type { Favourite } from "./models/Favourite";
export { favouritesReducer } from "./store/favouritesSlice";
