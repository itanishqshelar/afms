import React, { useState, useEffect, useRef, useCallback } from 'react';

/**
 * LocationAutocomplete - A reusable component for location autocomplete
 * Uses OpenStreetMap Nominatim API (free, no API key required)
 * Returns location name and coordinates for map integration
 */
const LocationAutocomplete = ({
    value,
    onChange,
    onSelect,
    placeholder = "Search for a location...",
    required = false,
    className = ""
}) => {
    const [query, setQuery] = useState(value || '');
    const [suggestions, setSuggestions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const [error, setError] = useState(null);

    const inputRef = useRef(null);
    const dropdownRef = useRef(null);
    const debounceRef = useRef(null);

    // Update query when value prop changes
    useEffect(() => {
        setQuery(value || '');
    }, [value]);

    // Click outside to close dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target) &&
                !inputRef.current.contains(event.target)
            ) {
                setShowDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Debounced search function
    const searchLocations = useCallback(async (searchQuery) => {
        if (!searchQuery || searchQuery.length < 3) {
            setSuggestions([]);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            // Nominatim API with India bias for better local results
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?` +
                `format=json&q=${encodeURIComponent(searchQuery)}&` +
                `countrycodes=in&limit=5&addressdetails=1`,
                {
                    headers: {
                        'Accept-Language': 'en',
                        // User-Agent required by Nominatim usage policy
                        'User-Agent': 'AFMS-ConstructionApp/1.0'
                    }
                }
            );

            if (!response.ok) {
                throw new Error('Failed to fetch locations');
            }

            const data = await response.json();

            // Format suggestions with essential info
            const formattedSuggestions = data.map(item => ({
                id: item.place_id,
                displayName: item.display_name,
                // Create a shorter display name for the dropdown
                shortName: formatShortName(item),
                lat: parseFloat(item.lat),
                lng: parseFloat(item.lon),
                type: item.type,
                addressDetails: item.address
            }));

            setSuggestions(formattedSuggestions);
            setShowDropdown(formattedSuggestions.length > 0);
        } catch (err) {
            console.error('Location search error:', err);
            setError('Unable to fetch locations. Please try again.');
            setSuggestions([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Format a shorter, cleaner display name
    const formatShortName = (item) => {
        const addr = item.address || {};
        const parts = [];

        // Add the most relevant parts
        if (addr.neighbourhood) parts.push(addr.neighbourhood);
        if (addr.suburb) parts.push(addr.suburb);
        if (addr.city || addr.town || addr.village) {
            parts.push(addr.city || addr.town || addr.village);
        }
        if (addr.state) parts.push(addr.state);

        // If we have at least city and state, use that
        if (parts.length >= 2) {
            return parts.slice(-3).join(', ');
        }

        // Fallback to truncated display name
        const displayParts = item.display_name.split(',');
        return displayParts.slice(0, 3).join(',').trim();
    };

    // Handle input change with debounce
    const handleInputChange = (e) => {
        const newValue = e.target.value;
        setQuery(newValue);
        setHighlightedIndex(-1);

        // Notify parent of text change
        if (onChange) {
            onChange(newValue);
        }

        // Clear previous debounce
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        // Debounce the API call (300ms)
        debounceRef.current = setTimeout(() => {
            searchLocations(newValue);
        }, 300);
    };

    // Handle suggestion selection
    const handleSelect = (suggestion) => {
        setQuery(suggestion.shortName);
        setShowDropdown(false);
        setHighlightedIndex(-1);

        // Notify parent with full location data
        if (onSelect) {
            onSelect({
                location: suggestion.shortName,
                displayName: suggestion.displayName,
                lat: suggestion.lat,
                lng: suggestion.lng
            });
        }
    };

    // Keyboard navigation
    const handleKeyDown = (e) => {
        if (!showDropdown || suggestions.length === 0) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setHighlightedIndex(prev =>
                    prev < suggestions.length - 1 ? prev + 1 : 0
                );
                break;
            case 'ArrowUp':
                e.preventDefault();
                setHighlightedIndex(prev =>
                    prev > 0 ? prev - 1 : suggestions.length - 1
                );
                break;
            case 'Enter':
                e.preventDefault();
                if (highlightedIndex >= 0) {
                    handleSelect(suggestions[highlightedIndex]);
                }
                break;
            case 'Escape':
                setShowDropdown(false);
                setHighlightedIndex(-1);
                break;
            default:
                break;
        }
    };

    // Get icon based on location type
    const getLocationIcon = (type) => {
        const iconClass = "w-4 h-4 text-gray-400";
        return (
            <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        );
    };

    return (
        <div className="relative">
            {/* Input Field */}
            <div className="relative">
                <svg
                    className="absolute left-3 top-3 w-5 h-5 text-gray-400 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                    placeholder={placeholder}
                    required={required}
                    className={`w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg 
                        focus:ring-2 focus:ring-primary-500 focus:border-transparent 
                        transition-all ${className}`}
                    autoComplete="off"
                />
                {/* Loading/Status indicator */}
                <div className="absolute right-3 top-3">
                    {isLoading ? (
                        <svg className="animate-spin w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                    ) : query.length > 0 ? (
                        <button
                            type="button"
                            onClick={() => {
                                setQuery('');
                                setSuggestions([]);
                                if (onChange) onChange('');
                                if (onSelect) onSelect({ location: '', lat: null, lng: null });
                            }}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    ) : null}
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <p className="text-red-500 text-xs mt-1">{error}</p>
            )}

            {/* Suggestions Dropdown */}
            {showDropdown && suggestions.length > 0 && (
                <div
                    ref={dropdownRef}
                    className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg 
                        shadow-lg max-h-60 overflow-y-auto"
                >
                    {suggestions.map((suggestion, index) => (
                        <button
                            key={suggestion.id}
                            type="button"
                            onClick={() => handleSelect(suggestion)}
                            className={`w-full px-4 py-3 text-left flex items-start gap-3 
                                transition-colors border-b border-gray-100 last:border-b-0
                                ${highlightedIndex === index
                                    ? 'bg-primary-50 text-primary-700'
                                    : 'hover:bg-gray-50'
                                }`}
                        >
                            {getLocationIcon(suggestion.type)}
                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-gray-900 truncate">
                                    {suggestion.shortName}
                                </p>
                                <p className="text-xs text-gray-500 truncate mt-0.5">
                                    {suggestion.displayName}
                                </p>
                            </div>
                        </button>
                    ))}
                    <div className="px-3 py-2 bg-gray-50 text-xs text-gray-400 flex items-center gap-1">
                        <span>Powered by</span>
                        <a
                            href="https://www.openstreetmap.org/copyright"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary-600 hover:underline"
                        >
                            OpenStreetMap
                        </a>
                    </div>
                </div>
            )}

            {/* No results message */}
            {showDropdown && query.length >= 3 && suggestions.length === 0 && !isLoading && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4 text-center">
                    <p className="text-gray-500 text-sm">No locations found for "{query}"</p>
                    <p className="text-gray-400 text-xs mt-1">Try a different search term</p>
                </div>
            )}
        </div>
    );
};

export default LocationAutocomplete;
