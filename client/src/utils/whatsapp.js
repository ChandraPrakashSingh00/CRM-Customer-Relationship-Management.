import { DEFAULT_COUNTRY_CODE } from '../constants.js'

// wa.me wants the full international number, digits only.
export function whatsAppLink(phone) {
  let digits = phone.replace(/\D/g, '')
  if (!phone.startsWith('+')) {
    digits = digits.replace(/^0+/, '')
    if (digits.length === 10) digits = DEFAULT_COUNTRY_CODE + digits
  }
  return `https://wa.me/${digits}`
}
