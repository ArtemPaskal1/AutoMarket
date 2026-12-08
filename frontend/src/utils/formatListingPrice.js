//@ts-nocheck
const priceNumberFormat = new Intl.NumberFormat('en-US');
const currencySymbols = new Map([
    ['EUR', '€'],
    ['USD', '$']
]);

export function formatListingPrice(amount, currency) {
    const symbol = currencySymbols.get(currency);

    if (!symbol || !Number.isFinite(amount)) {
        return '—';
    }

    return symbol + priceNumberFormat.format(amount);
}
