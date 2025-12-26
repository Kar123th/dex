// Helper functions for formatting numbers and prices

export const formatNumber = (num) => {
  if (num >= 1e9) {
    return `$${(num / 1e9).toFixed(1)}B`
  }
  if (num >= 1e6) {
    return `$${(num / 1e6).toFixed(1)}M`
  }
  if (num >= 1e3) {
    return `$${(num / 1e3).toFixed(1)}K`
  }
  return `$${num.toFixed(2)}`
}

export const formatPrice = (price) => {
  const numPrice = parseFloat(price)
  
  if (isNaN(numPrice)) {
    return '$0.00'
  }
  
  if (numPrice < 0.000001) {
    return `$${numPrice.toFixed(8)}`
  }
  if (numPrice < 0.0001) {
    return `$${numPrice.toFixed(6)}`
  }
  if (numPrice < 0.01) {
    return `$${numPrice.toFixed(4)}`
  }
  if (numPrice < 1) {
    return `$${numPrice.toFixed(3)}`
  }
  if (numPrice < 10) {
    return `$${numPrice.toFixed(2)}`
  }
  
  return `$${numPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export const getTimeAgo = (timestamp) => {
  const now = Date.now()
  const diff = now - timestamp
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const months = Math.floor(diff / (1000 * 60 * 60 * 24 * 30))
  const years = Math.floor(diff / (1000 * 60 * 60 * 24 * 365))
  
  if (years > 0) {
    return `${years}yr`
  }
  if (months > 0) {
    return `${months}mo`
  }
  if (days > 0) {
    return `${days}d`
  }
  if (hours > 0) {
    return `${hours}h`
  }
  if (minutes > 0) {
    return `${minutes}m`
  }
  return '1m'
}
