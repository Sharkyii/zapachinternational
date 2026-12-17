import type { ImgHTMLAttributes } from 'react'
import { clsx } from 'clsx'
import { PHOTOS, PhotoName, photoSrc, photoSrcSet } from '@/config/photos'

interface PhotoProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'width' | 'height'> {
  name: PhotoName
  /** How wide the photo is displayed, so the browser downloads a suitable size */
  sizes?: string
  /** Load immediately with high priority (only for the first visible photo of a page) */
  priority?: boolean
  /** Purely decorative: empty alt text */
  decorative?: boolean
}

/** Responsive photograph: the browser picks the smallest file that is sharp on the visitor's screen. */
export default function Photo({ name, sizes = '100vw', priority, decorative, alt, className, ...rest }: PhotoProps) {
  const photo = PHOTOS[name]
  return (
    <img
      src={photoSrc(name)}
      srcSet={photoSrcSet(name)}
      sizes={sizes}
      width={photo.w}
      height={photo.h}
      alt={decorative ? '' : (alt ?? photo.alt)}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      {...(priority ? { fetchpriority: 'high' } : {})}
      className={clsx('object-cover', className)}
      {...rest}
    />
  )
}
