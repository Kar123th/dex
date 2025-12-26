// Token classification utilities

export const isMemeToken = (symbol, name) => {
  const memeTokens = [
    'BONK', 'PEPE', 'SHIB', 'DOGE', 'WIF', 'POPCAT', 'MEW', 'BRETT', 'MOTHER',
    'TOSHI', 'MYRO', 'SLERF', 'BOME', 'PONKE', 'HOBBES', 'PNUT', 'GOAT', 'MOODENG',
    'FWOG', 'CHILLGUY', 'PORK', 'RETARDIO', 'SIGMA', 'MICHI', 'GIKO', 'DADDY',
    'MEME', 'TRUMP', 'ELON', 'BIDEN', 'WOJAK', 'PEPE2', 'DOGWIFHAT', 'BOOK'
  ]
  
  const memePhrases = ['meme', 'dog', 'cat', 'frog', 'inu', 'coin', 'token']
  
  const symbolUpper = symbol?.toUpperCase() || ''
  const nameUpper = name?.toUpperCase() || ''
  
  // Check exact matches
  if (memeTokens.includes(symbolUpper)) return true
  
  // Check if name contains meme-related phrases
  return memePhrases.some(phrase => nameUpper.includes(phrase.toUpperCase()))
}

export const isCommonToken = (symbol) => {
  const commonTokens = [
    'SOL', 'USDC', 'USDT', 'BTC', 'ETH', 'JUP', 'RAY', 'ORCA', 'SRM', 'MNGO',
    'GMT', 'ATLAS', 'MNDE', 'PYTH', 'JTO', 'WEN', 'RENDER', 'HNT', 'MOBILE',
    'JITO', 'KMNO', 'DRIFT', 'ZEUS', 'FIDA', 'COPE', 'STEP', 'MEDIA', 'ROPE'
  ]
  
  return commonTokens.includes(symbol?.toUpperCase())
}
