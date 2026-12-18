// Campaign: 48 night trains x 8 nights = 384 levels, 1,152 medals.
// Every level is derived deterministically so the patience bot can prove it.
export const TRAINS = [
  "Velvet Sleeper", "Copper Night Mail", "Moonlit Limited", "Amber Pullman",
  "Silent Corridor", "Third Night Express", "Lantern Local", "Midnight Parcel",
  "Ivory Berth", "Starlight Sleeper", "Quiet Coupling", "Dawnbound Mail",
];
export const NIGHTS = [
  "First Berth", "Ticket Punch", "Swaying Corridor", "Steam Vent",
  "Sleeping Car", "Gangway Bell", "Last Porthole", "Dawn Arrival",
];
export const CAR_KINDS = [
  "sleeper berth", "dining car", "mail van", "luggage rack", "observation dome",
  "kitchen galley", "ticket office", "washroom corridor", "baggage cage",
  "conductor cabin", "reading saloon", "parcel shelf", "coat closet",
  "tea trolley bay", "blanket store", "lamp room", "coal tender link",
  "gangway bell", "porthole row", "brake van",
];
export function levelAt(index) {
  const train = Math.floor(index / 8) % 48;
  const night = index % 8;
  return {
    index, number: index + 1, train, night,
    trainName: TRAINS[train % TRAINS.length] + (train >= 12 ? " " + (Math.floor(train / 12) + 1) : ""),
    nightName: NIGHTS[night],
    carKind: CAR_KINDS[(train * 3 + night) % CAR_KINDS.length],
    letters: 12, par: 47 - night,
    swayPeriod: 7 - (night % 3) * 0.5,
    ventPeriod: 2.6,
    seed: 7100 + index * 37,
  };
}
export const LEVELS = Array.from({ length: 384 }, (_, i) => levelAt(i));
export const MEDALS = 384 * 3;
export function medalFor(grade, unseen, seconds, par) {
  if (!unseen) return "none";
  if (grade === "S" && seconds <= par) return "gold";
  if (grade === "S" || grade === "A") return "silver";
  return "bronze";
}
