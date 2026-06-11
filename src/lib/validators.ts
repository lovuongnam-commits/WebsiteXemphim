export function isValidUrl(value: string) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol);
  } catch {
    return false;
  }
}

export function validateYouTubeUrl(value: string) {
  const id = extractYouTubeId(value);
  return Boolean(id);
}

function extractYouTubeId(value: string) {
  const regex = /(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([\w-]{11})/;
  const match = value.match(regex);
  return match ? match[1] : null;
}
