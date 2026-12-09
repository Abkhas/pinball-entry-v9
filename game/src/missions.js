// missions.js — the TOUR OF THE HOURS: six named clockwork stations, each
// lit by aiming at its shot. Completing one lights its insert and advances
// the tour toward the jackpot. The tour must read as rich as a five-booth
// carnival tour — a thin menu loses C2, so every station owns a visible
// insert and a progress pip on the HUD.

export const TOUR_STATIONS = [
  { id: 0, name: 'ESCAPEMENT', award: 100000 },
  { id: 1, name: 'BALANCE', award: 100000 },
  { id: 2, name: 'CHRONOMETER', award: 100000 },
  { id: 3, name: 'ASTRARIUM', award: 100000 },
  { id: 4, name: 'CARILLON', award: 100000 },
  { id: 5, name: 'REGULATOR', award: 100000 },
];
export const TOUR_COMPLETE_BONUS = 250000;

export class TourOfHours {
  constructor() {
    this.done = new Set();
    this.current = 0;
  }

  // Light the next station in order. Returns the station or null if done.
  completeNext() {
    if (this.current >= TOUR_STATIONS.length) return null;
    const station = TOUR_STATIONS[this.current];
    this.done.add(station.id);
    this.current += 1;
    return station;
  }

  count() {
    return this.done.size;
  }

  complete() {
    return this.done.size >= TOUR_STATIONS.length;
  }

  nextName() {
    if (this.current >= TOUR_STATIONS.length) return 'GRAND COMPLICATION';
    return TOUR_STATIONS[this.current].name;
  }

  reset() {
    this.done = new Set();
    this.current = 0;
  }
}
