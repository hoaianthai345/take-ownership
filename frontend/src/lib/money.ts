// Money is an integer number of VND, formatted only here: 190000 -> "190.000 ₫".
export const formatNumber = (n: number) =>
  String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const formatMoney = (n: number) => `${formatNumber(n)} ₫`;

export const FREE_SHIPPING_FROM = 500000;
