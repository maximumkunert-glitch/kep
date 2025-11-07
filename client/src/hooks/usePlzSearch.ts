import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";

export interface PlzResult {
  postalCode: string;
  name: string;
}

/**
 * Custom hook for PLZ/Locality search with debouncing
 * Supports Deutschland, Österreich, and Schweiz
 */
export function usePlzSearch(country: string, searchType: "postalCode" | "name") {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedTerm, setDebouncedTerm] = useState("");

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch results from API
  const { data: results = [], isLoading } = useQuery<PlzResult[]>({
    queryKey: ["/api/plz/localities", searchType, country, debouncedTerm],
    enabled: debouncedTerm.length >= 2, // Only search if at least 2 characters
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  const updateSearchTerm = useCallback((term: string) => {
    setSearchTerm(term);
  }, []);

  const reset = useCallback(() => {
    setSearchTerm("");
    setDebouncedTerm("");
  }, []);

  return {
    searchTerm,
    updateSearchTerm,
    results,
    isLoading,
    reset
  };
}
