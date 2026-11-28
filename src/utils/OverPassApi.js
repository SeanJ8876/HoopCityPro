fetch("https://overpass-api.de/api/interpreter", {
  method: "POST",
  body:
    "data=" +
    encodeURIComponent(
      '[out:json][timeout:25];nwr["leisure"="pitch"]["sport"="basketball"](around:5000,40.7128,-74.0060);out center 10;',
    ),
})
  .then((r) => r.json())
  .then((d) => console.log(d.elements));

const OVERPASS_URL = "https://overpass-api.de/api/interpreter";

function checkResponse(res) {
  if (res.ok) {
    return res.json();
  }
  return Promise.reject(new Error(`Error: ${res.status} ${res.statusText}`));
}

function request(query) {
  return fetch(OVERPASS_URL, {
    method: "POST",
    body: `data=${encodeURIComponent(query)}`,
  }).then(checkResponse);
}

// Outdoor basketball courts within `radius` meters of a point.
export function getNearbyCourts(latitude, longitude, radius = 8000) {
  const query = `[out:json][timeout:25];
nwr["leisure"="pitch"]["sport"="basketball"](around:${radius},${latitude},${longitude});
out center 40;`;
  return request(query).then((data) => data.elements);
}

// Gyms and rec or community centers that list basketball.
export function getNearbyRecCenters(latitude, longitude, radius = 8000) {
  const query = `[out:json][timeout:25];
(
  nwr["leisure"="sports_centre"]["sport"~"basketball"](around:${radius},${latitude},${longitude});
  nwr["amenity"="community_centre"]["sport"~"basketball"](around:${radius},${latitude},${longitude});
);
out center 40;`;
  return request(query).then((data) => data.elements);
}
