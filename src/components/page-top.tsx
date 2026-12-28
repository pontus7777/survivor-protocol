/**
 * After a navigation, Next scrolls to the first element of the page that changed.
 * Below a tall shared layout that would be halfway down, so a page that puts this
 * first opens at the top instead. No parent may be positioned.
 */
export const PageTop = () => <div aria-hidden className="pointer-events-none absolute top-0 left-0 size-px" />;
