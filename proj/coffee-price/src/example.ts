export const startingPrice = 18;
export const costs = [
  {label: '原料', increase: 2},
  {label: '运输', increase: 1},
  {label: '门店运营', increase: 1},
] as const;

export const increase = costs.reduce((sum, cost) => sum + cost.increase, 0);
export const finalPrice = startingPrice + increase;
