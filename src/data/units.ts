/** Trade units used by listings and request forms. */
export const quantityUnits = ["piece", "set", "pair", "dozen", "metre", "kg", "jar", "box", "cone"] as const;
export type QuantityUnit = (typeof quantityUnits)[number];
