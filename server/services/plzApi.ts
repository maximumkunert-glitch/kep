/**
 * OpenPLZ API Service
 * Provides postal code, locality, and street data for Germany, Austria, and Switzerland
 * API Documentation: https://openplzapi.org/swagger/index.html
 */

const BASE_URL = "https://openplzapi.org";

export type Country = "Deutschland" | "Österreich" | "Schweiz";

interface LocalityResult {
  postalCode: string;
  name: string;
  key?: string;
}

interface StreetResult {
  name: string;
  postalCode: string;
  locality: string;
}

interface FullTextSearchResult {
  postalCode: string;
  locality: string;
  street?: string;
}

/**
 * Maps country names to API endpoints
 */
function getCountryCode(country: Country): string {
  const countryMap: Record<Country, string> = {
    "Deutschland": "de",
    "Österreich": "at",
    "Schweiz": "ch"
  };
  return countryMap[country] || "de";
}

/**
 * Search localities by postal code
 * Returns all localities matching the postal code pattern
 */
export async function searchLocalitiesByPostalCode(
  country: Country,
  postalCode: string,
  page: number = 1,
  pageSize: number = 50
): Promise<LocalityResult[]> {
  const countryCode = getCountryCode(country);
  const url = `${BASE_URL}/${countryCode}/Localities?postalCode=${encodeURIComponent(postalCode)}&page=${page}&pageSize=${pageSize}`;
  
  try {
    const response = await fetch(url, {
      headers: { 'Accept': 'application/json' }
    });
    
    if (!response.ok) {
      console.error(`OpenPLZ API error: ${response.status}`);
      return [];
    }
    
    const data = await response.json();
    return data.map((item: any) => ({
      postalCode: item.postalCode,
      name: item.name,
      key: item.key
    }));
  } catch (error) {
    console.error('Error fetching localities:', error);
    return [];
  }
}

/**
 * Search localities by name
 * Returns all localities matching the name pattern
 */
export async function searchLocalitiesByName(
  country: Country,
  name: string,
  page: number = 1,
  pageSize: number = 50
): Promise<LocalityResult[]> {
  const countryCode = getCountryCode(country);
  const url = `${BASE_URL}/${countryCode}/Localities?name=${encodeURIComponent(name)}&page=${page}&pageSize=${pageSize}`;
  
  try {
    const response = await fetch(url, {
      headers: { 'Accept': 'application/json' }
    });
    
    if (!response.ok) {
      console.error(`OpenPLZ API error: ${response.status}`);
      return [];
    }
    
    const data = await response.json();
    return data.map((item: any) => ({
      postalCode: item.postalCode,
      name: item.name,
      key: item.key
    }));
  } catch (error) {
    console.error('Error fetching localities by name:', error);
    return [];
  }
}

/**
 * Full-text search across street name, postal code, and city
 * Most flexible search option
 */
export async function fullTextSearch(
  country: Country,
  searchTerm: string,
  page: number = 1,
  pageSize: number = 50
): Promise<FullTextSearchResult[]> {
  const countryCode = getCountryCode(country);
  const url = `${BASE_URL}/${countryCode}/FullTextSearch?searchTerm=${encodeURIComponent(searchTerm)}&page=${page}&pageSize=${pageSize}`;
  
  try {
    const response = await fetch(url, {
      headers: { 'Accept': 'application/json' }
    });
    
    if (!response.ok) {
      console.error(`OpenPLZ API error: ${response.status}`);
      return [];
    }
    
    const data = await response.json();
    return data.map((item: any) => ({
      postalCode: item.postalCode,
      locality: item.locality,
      street: item.street || item.name
    }));
  } catch (error) {
    console.error('Error in full-text search:', error);
    return [];
  }
}

/**
 * Search streets by name, postal code, and/or locality
 */
export async function searchStreets(
  country: Country,
  params: {
    name?: string;
    postalCode?: string;
    locality?: string;
  },
  page: number = 1,
  pageSize: number = 50
): Promise<StreetResult[]> {
  const countryCode = getCountryCode(country);
  const queryParams = new URLSearchParams();
  
  if (params.name) queryParams.append('name', params.name);
  if (params.postalCode) queryParams.append('postalCode', params.postalCode);
  if (params.locality) queryParams.append('locality', params.locality);
  queryParams.append('page', page.toString());
  queryParams.append('pageSize', pageSize.toString());
  
  const url = `${BASE_URL}/${countryCode}/Streets?${queryParams.toString()}`;
  
  try {
    const response = await fetch(url, {
      headers: { 'Accept': 'application/json' }
    });
    
    if (!response.ok) {
      console.error(`OpenPLZ API error: ${response.status}`);
      return [];
    }
    
    const data = await response.json();
    return data.map((item: any) => ({
      name: item.name,
      postalCode: item.postalCode,
      locality: item.locality
    }));
  } catch (error) {
    console.error('Error searching streets:', error);
    return [];
  }
}
