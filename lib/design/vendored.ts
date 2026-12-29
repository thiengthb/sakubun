// components/tntui holds components copied from the tntui registry by its add-to-project script. tntui
// checks them with its own newer rules (`pnpm verify` there) before they are published, and a rerun of
// the script overwrites them, so sakubun's older rules leave that folder alone. Everything sakubun
// writes itself, screens built with those components included, is still checked.
const VENDORED = 'components/tntui/';

export const isVendored = (path: string) => path.startsWith(VENDORED);
