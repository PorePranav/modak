import { MAP_LOOKUP_TIMEOUT_MS } from '../config/store.config';
import type { Coordinates } from '../types/customTypes';
import { locationSchema } from '../validators/location.validations';

const MAX_REDIRECTS = 3;
const SHORT_LINK_HOSTS = ['maps.app.goo.gl', 'goo.gl'];

const NUMBER = '(-?\\d{1,3}(?:\\.\\d+)?)';
const DECIMAL = '(-?\\d{1,3}\\.\\d+)';
const PAIR = `${NUMBER}\\s*,\\s*\\+?${NUMBER}`;

const linkPatterns = [
  new RegExp(`!3d${NUMBER}!4d${NUMBER}`),
  new RegExp(`[?&](?:q|query|ll|destination|daddr)=(?:loc:)?${PAIR}`),
  new RegExp(`/maps/(?:search|place|dir/)/?${PAIR}`),
];

const toCoordinates = (match: RegExpMatchArray | null): Coordinates | null => {
  const { data } = locationSchema.safeParse({
    latitude: Number(match?.[1] ?? NaN),
    longitude: Number(match?.[2] ?? NaN),
  });

  return data ?? null;
};

const decodeLink = (link: string) => {
  try {
    return decodeURIComponent(link.replaceAll('+', ' '));
  } catch {
    return link;
  }
};

const readLink = (link: string): Coordinates | null => {
  const text = decodeLink(link);

  for (const pattern of linkPatterns) {
    const coordinates = toCoordinates(text.match(pattern));

    if (coordinates) return coordinates;
  }

  return null;
};

const followShortLink = async (link: string): Promise<string | null> => {
  let currentLink = link;

  for (let redirects = 0; redirects < MAX_REDIRECTS; redirects++) {
    const url = new URL(currentLink);

    if (url.protocol !== 'https:' || !SHORT_LINK_HOSTS.includes(url.hostname))
      return currentLink;

    const response = await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(MAP_LOOKUP_TIMEOUT_MS),
    });
    const nextLink = response.headers.get('location');

    if (!nextLink) return null;

    currentLink = new URL(nextLink, url).href;
  }

  return currentLink;
};

export const readPastedLocation = async (
  text: string,
): Promise<Coordinates | null> => {
  const pair = text.match(
    new RegExp(`^\\(?${DECIMAL}\\s*,\\s*${DECIMAL}\\)?$`),
  );

  if (pair) return toCoordinates(pair);

  const link = text.match(/https?:\/\/\S+/)?.[0];

  if (!link) return null;

  try {
    const fullLink = await followShortLink(link);

    return fullLink ? readLink(fullLink) : null;
  } catch (err) {
    console.error('Map link lookup failed', err);

    return null;
  }
};
