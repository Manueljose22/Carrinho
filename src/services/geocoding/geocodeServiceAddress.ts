type NominatimResult = {
  lat?: string;
  lon?: string;
  address?: { country_code?: string };
};

let lastRequestAt = 0;

export type GeoCoordinates = {
  latitude: number;
  longitude: number;
};

/**
 * Geocodificação pontual de endereços de serviço em Angola.
 * Só é chamada quando um coordenador cria/actualiza um ponto.
 * O resultado é persistido no Supabase para evitar novas consultas.
 */
export async function geocodeServiceAddress(address: string): Promise<GeoCoordinates | null> {
  const query = `${address.trim()}, Luanda, Angola`;
  if (!address.trim()) return null;

  const waitMs = Math.max(0, 1100 - (Date.now() - lastRequestAt));
  if (waitMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }

  lastRequestAt = Date.now();

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=1&countrycodes=ao&q=${encodeURIComponent(query)}`;
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Carrinho/1.0 (service point geocoding)',
      },
    });

    if (!response.ok) return null;

    const results = await response.json() as NominatimResult[];
    const result = results[0];
    if (!result?.lat || !result.lon || result.address?.country_code !== 'ao') return null;

    const latitude = Number(result.lat);
    const longitude = Number(result.lon);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

    return { latitude, longitude };
  } catch {
    // A geocodificação é complementar: falhas de rede nunca impedem guardar o ponto.
    return null;
  }
}
