'use client'

import { usePathname } from 'next/navigation'
import { fullLangList } from '@/constants/languages'

export const useLang = (): string => {
  const pathname = usePathname()
  const firstSegment = pathname.split('/')[1]?.toLowerCase()

  const locales = Object.keys(fullLangList)
  const isValidLocale = locales.includes(firstSegment)

  return isValidLocale ? firstSegment : 'en-ca' 
}
