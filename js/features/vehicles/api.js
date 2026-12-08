import { API_BASE } from "../../config.js";
import { fetchJSON } from "../../core/api.js";

export function getStarships() {
  return fetchJSON(`${API_BASE}/starships`);
}

export function getVehicles() {
  return fetchJSON(`${API_BASE}/vehicles`);
}
