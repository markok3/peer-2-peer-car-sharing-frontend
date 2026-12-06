// Static link lists for the "Browse" directory at the bottom of the home page.
export const browseDirectory = [
  {
    id: "types",
    label: "Vehicle types",
    links: ["Cars", "SUVs", "Minivans", "Trucks", "Vans", "Convertibles", "Electric cars", "Hybrid cars", "Luxury cars", "Sports cars", "Classic cars", "7-seaters"],
  },
  {
    id: "makes",
    label: "Makes",
    links: ["Audi", "BMW", "Dacia", "Fiat", "Ford", "Hyundai", "Kia", "Mazda", "Mercedes-Benz", "Renault", "Škoda", "Tesla", "Toyota", "Volkswagen", "Volvo"],
  },
  {
    id: "cities",
    label: "Cities",
    links: ["Skopje", "Ohrid", "Bitola", "Tetovo", "Kumanovo", "Prilep", "Struga", "Belgrade", "Novi Sad", "Sofia", "Plovdiv", "Thessaloniki", "Tirana", "Podgorica", "Zagreb"],
  },
  {
    id: "airports",
    label: "Airports",
    links: ["Skopje (SKP)", "Ohrid (OHD)", "Belgrade (BEG)", "Niš (INI)", "Sofia (SOF)", "Thessaloniki (SKG)", "Tirana (TIA)", "Podgorica (TGD)", "Zagreb (ZAG)"],
  },
];

export const popularMakes = ["Audi", "BMW", "Dacia", "Fiat", "Ford", "Hyundai", "Kia", "Mazda", "Mercedes-Benz", "Renault", "Škoda", "Tesla", "Toyota", "Volkswagen", "Volvo"];

export const timeSlots = Array.from({ length: 48 }, (_, i) => {
  const hours = String(Math.floor(i / 2)).padStart(2, "0");
  return `${hours}:${i % 2 === 0 ? "00" : "30"}`;
});
