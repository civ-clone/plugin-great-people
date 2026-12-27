"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasGreatWorks = exports.greatWorksOffered = void 0;
// The games whose Great Artists can make Great Works (great-people-culture).
const withGreatWorks = new WeakSet();
/** Notes that `game`'s Great Artists can make Great Works: Culture's glue says. */
const greatWorksOffered = (game) => {
    withGreatWorks.add(game);
};
exports.greatWorksOffered = greatWorksOffered;
/** Whether `game`'s Great Artists can make Great Works (`greatWorksOffered`), for its orders and Civilopedia. */
const hasGreatWorks = (game) => withGreatWorks.has(game);
exports.hasGreatWorks = hasGreatWorks;
//# sourceMappingURL=greatWorks.js.map