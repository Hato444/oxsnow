import { FILM_PRICE, PASS_PRICE } from "./rules.mjs";

const price = (minor) => `M${(minor / 100).toFixed(2)}`;
const amount = (minor) => (minor / 100).toFixed(2);

export const FILM_PRICE_LABEL = price(FILM_PRICE);
export const PASS_PRICE_LABEL = price(PASS_PRICE);
export const FILM_PRICE_INPUT = amount(FILM_PRICE);
export const PASS_PRICE_INPUT = amount(PASS_PRICE);
export const FILM_PRICE_LABEL_LONG = `${FILM_PRICE_LABEL} LSL`;
export const PASS_PRICE_LABEL_LONG = `${PASS_PRICE_LABEL} LSL`;
