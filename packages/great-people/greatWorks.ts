// The games whose Great Artists can make Great Works (great-people-culture).
const withGreatWorks = new WeakSet<object>();

/** Notes that `game`'s Great Artists can make Great Works: Culture's glue says. */
export const greatWorksOffered = (game: object): void => {
  withGreatWorks.add(game);
};

/** Whether `game`'s Great Artists can make Great Works (`greatWorksOffered`), for its orders and Civilopedia. */
export const hasGreatWorks = (game: object): boolean =>
  withGreatWorks.has(game);
