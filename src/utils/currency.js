export const EXCHANGE_RATES = {
  USD: 1.0,
  EUR: 0.93,
  GBP: 0.79,
  INR: 83.20,
  JPY: 150.0,
  CAD: 1.35
}

export const convertCurrency = (amount, fromCurrency = 'USD', toCurrency = 'USD') => {
  const fromRate = EXCHANGE_RATES[fromCurrency] || 1.0
  const toRate = EXCHANGE_RATES[toCurrency] || 1.0
  
  // Convert to base USD first, then to target currency
  const amountInUSD = amount / fromRate
  return amountInUSD * toRate
}

export const formatCurrency = (amount, currencyCode = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: 2
  }).format(amount)
}
