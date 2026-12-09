const SYMBOLS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

export function getRandomHash(length = 10): string {
  let result = ''

  if (window.crypto?.getRandomValues) {
    const randomValues = new Uint32Array(length)
    window.crypto.getRandomValues(randomValues)

    randomValues.forEach((value) => {
      result += SYMBOLS.charAt(value % SYMBOLS.length)
    })
  } else {
    for (let index = 0; index < length; index += 1) {
      result += SYMBOLS.charAt(Math.floor(Math.random() * SYMBOLS.length))
    }
  }

  return result
}
