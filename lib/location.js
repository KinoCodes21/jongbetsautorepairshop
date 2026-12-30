// Asks the browser where the customer is: { lat, lng }. It throws an error with
// a message to show them when that fails. Browsers only share the location on
// https pages and on localhost.
export function getLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("This browser can’t share your location. Please type your address."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
      ({ code }) =>
        reject(
          new Error(
            code === 1
              ? "Location is blocked for this site. Allow it in your browser, or type your address."
              : "We couldn’t find your location. Try again, or type your address.",
          ),
        ),
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  });
}

// The address at a location, from OpenStreetMap's free service. It allows one
// lookup a second for the whole site, so only call it when a customer shares
// their location. Without an answer, this returns the coordinates.
// Rules: https://operations.osmfoundation.org/policies/nominatim/
export async function getAddress({ lat, lng }) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
      { signal: AbortSignal.timeout(6000) },
    );
    const { display_name: address } = await response.json();
    if (address) return address;
  } catch {
    // No internet, or the service is busy.
  }
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}
