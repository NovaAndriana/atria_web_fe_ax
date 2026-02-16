"use client";

import React, { useCallback, useState, useRef, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin, Search } from "lucide-react";
import { type SelectedLocation } from "./types";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";
import usePlacesAutocomplete, {
  getGeocode,
  getLatLng,
} from "use-places-autocomplete";

const libraries: "places"[] = ["places"];

const defaultCenter = {
  lat: -6.2088, // Jakarta coordinates as default
  lng: 106.8456,
};

const mapContainerStyle = {
  width: "100%",
  height: "400px",
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: false,
};

interface MapLocationStepProps {
  selectedLocation: SelectedLocation | null;
  onLocationSelect: (location: SelectedLocation) => void;
}

interface PlacesAutocompleteProps extends MapLocationStepProps {
  map: google.maps.Map | null;
  isLoaded: boolean;
}

function PlacesAutocomplete({
  map,
  isLoaded,
  selectedLocation,
  onLocationSelect,
}: PlacesAutocompleteProps) {
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const {
    ready,
    value,
    suggestions: { status, data },
    setValue,
    init,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {
      componentRestrictions: { country: "id" },
    },
    debounce: 300,
  });

  useEffect(() => {
    if (isLoaded) {
      init();
    }
  }, [isLoaded, init]);

  useEffect(() => {
    if (selectedLocation) {
      setValue(selectedLocation.address || "", false);
    }
  }, [selectedLocation, setValue]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };

  const handleSelect = async ({
    description,
  }: google.maps.places.AutocompletePrediction) => {
    setValue(description, false);
    clearSuggestions();

    try {
      const results = await getGeocode({ address: description });
      const placeId = results[0].place_id;
      const { lat, lng } = getLatLng(results[0]);

      const newLocation: SelectedLocation = {
        lat,
        lng,
        address: description,
        placeId,
      };

      onLocationSelect(newLocation);

      if (map) {
        map.panTo({ lat, lng });
        map.setZoom(16);
      }
    } catch (error) {
      console.error("Error: ", error);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        clearSuggestions();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [clearSuggestions]);

  return (
    <div className="relative" ref={searchContainerRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          type="text"
          placeholder="Search address or place..."
          value={value}
          onChange={handleInput}
          disabled={!ready}
          className="pl-10 pr-4 text-sm md:text-base"
        />
      </div>
      {status === "OK" && (
        <div className="absolute top-full left-0 right-0 z-10 bg-white border border-gray-200 rounded-sm mt-1 shadow-lg">
          <ul className="py-1">
            {data.map((suggestion) => {
              const {
                place_id,
                structured_formatting: { main_text, secondary_text },
              } = suggestion;
              return (
                <li
                  key={place_id}
                  onClick={() => handleSelect(suggestion)}
                  className="px-4 py-2 cursor-pointer hover:bg-gray-100"
                >
                  <p className="text-sm">
                    <span className="font-medium">{main_text}</span>{" "}
                    <span className="text-gray-500">{secondary_text}</span>
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function MapLocationStep({
  selectedLocation,
  onLocationSelect,
}: MapLocationStepProps) {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries,
  });
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const onMapLoad = useCallback((map: google.maps.Map) => {
    setMap(map);
  }, []);

  const onMapClick = useCallback(
    (event: google.maps.MapMouseEvent) => {
      if (event.latLng) {
        setIsLoading(true);
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();

        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ location: { lat, lng } }, (results, status) => {
          setIsLoading(false);
          if (status === "OK" && results && results[0]) {
            const address = results[0].formatted_address;
            const newLocation: SelectedLocation = {
              lat,
              lng,
              address,
              placeId: "",
            };
            onLocationSelect(newLocation);
          } else {
            // Fallback if geocoding fails
            const newLocation: SelectedLocation = {
              lat,
              lng,
              address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
              placeId: "",
            };
            onLocationSelect(newLocation);
          }
        });
      }
    },
    [onLocationSelect]
  );

  const getCurrentLocation = useCallback(() => {
    if (navigator.geolocation) {
      setIsLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          const geocoder = new google.maps.Geocoder();
          geocoder.geocode({ location: { lat, lng } }, (results, status) => {
            setIsLoading(false);
            if (status === "OK" && results && results[0]) {
              const address = results[0].formatted_address;
              const newLocation: SelectedLocation = {
                lat,
                lng,
                address,
                placeId: "",
              };
              onLocationSelect(newLocation);

              // Pan map to current location
              if (map) {
                map.panTo({ lat, lng });
                map.setZoom(16);
              }
            }
          });
        },
        (error) => {
          setIsLoading(false);
          console.error("Error getting current location:", error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000,
        }
      );
    }
  }, [map, onLocationSelect]);

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Label>Search Location on Map</Label>

        {isLoaded ? (
          <>
            {/* Search Input with Autocomplete */}
            <div className="flex flex-col md:flex-row items-center gap-2">
              <div className="flex-1 w-full md:w-auto">
                <PlacesAutocomplete
                  map={map}
                  isLoaded={isLoaded}
                  selectedLocation={selectedLocation}
                  onLocationSelect={onLocationSelect}
                />
              </div>

              {/* Current Location Button */}
              <Button
                type="button"
                variant="default_fade"
                onClick={getCurrentLocation}
                disabled={isLoading}
                className="flex items-center gap-2 h-10 border w-full md:w-auto"
              >
                <MapPin className="h-4 w-4" />
                {isLoading ? "Getting location..." : "Use Current Location"}
              </Button>
            </div>

            {/* Google Map */}
            <div className="relative">
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={
                  selectedLocation
                    ? {
                        lat: selectedLocation.lat || 0,
                        lng: selectedLocation.lng || 0,
                      }
                    : defaultCenter
                }
                zoom={selectedLocation ? 16 : 11}
                onLoad={onMapLoad}
                onClick={onMapClick}
                options={mapOptions}
              >
                {selectedLocation && (
                  <Marker
                    position={{
                      lat: selectedLocation.lat || 0,
                      lng: selectedLocation.lng || 0,
                    }}
                    title={selectedLocation.address}
                  />
                )}
              </GoogleMap>

              {isLoading && (
                <div className="absolute inset-0 bg-white bg-opacity-50 flex items-center justify-center rounded-sm">
                  <p className="text-gray-500">Processing location...</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="w-full h-64 bg-gray-100 rounded-sm flex items-center justify-center">
            <p className="text-gray-500">Loading Google Maps...</p>
          </div>
        )}

        {/* Selected Location Display */}
        {selectedLocation && (
          <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-sm">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-emerald-700">
                  Location Selected
                </p>
                <p className="text-sm text-emerald-600 mt-1">
                  {selectedLocation.address}
                </p>
                <p className="text-xs text-emerald-600 mt-1">
                  Coordinates: {selectedLocation.lat?.toFixed(6) || "0.000000"},{" "}
                  {selectedLocation.lng?.toFixed(6) || "0.000000"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="text-sm text-gray-600 bg-gray-50 px-4 py-3 rounded-sm">
          <p className="font-medium mb-1">How to select location:</p>
          <ul className="space-y-1 text-xs">
            <li>• Type an address in the search box above</li>
            <li>• Click anywhere on the map to select that location</li>
            <li>
              • Use &quot;Current Location&quot; button to auto-detect your
              location
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
