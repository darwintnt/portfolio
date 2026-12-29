const CLOUDINARY_UPLOAD = /(\/image\/upload\/)(?:f_auto,q_auto\/)?/;

/**
 * Cloudinary originals are full-size PNG screenshots (up to 4 MB). Ask for a
 * modern format at card size instead; any other URL is returned unchanged.
 */
export function cardImageUrl(url: string): string {
  return url.replace(CLOUDINARY_UPLOAD, '$1f_auto,q_auto,c_limit,w_1200/');
}
