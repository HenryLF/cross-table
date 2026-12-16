import type { Lang } from "./lang";

// Ready-made settings for a random exercise: what is counted, and the two
// criteria that split it. The criterion sizes decide the size of the table.

export interface Theme {
  unit: string;
  rowNames: string[];
  colNames: string[];
}

type Bilingual = Record<Lang, Theme>;

const THEMES: readonly Bilingual[] = [
  {
    en: { unit: "students", rowNames: ["Girls", "Boys"], colNames: ["Glasses", "No glasses"] },
    fr: { unit: "élèves", rowNames: ["Filles", "Garçons"], colNames: ["Lunettes", "Sans lunettes"] },
  },
  {
    en: { unit: "students", rowNames: ["School lunch", "Lunch at home"], colNames: ["Year 7", "Year 8", "Year 9"] },
    fr: { unit: "élèves", rowNames: ["Demi-pensionnaires", "Externes"], colNames: ["Sixième", "Cinquième", "Quatrième"] },
  },
  {
    en: { unit: "students", rowNames: ["Walk", "Bus", "Car"], colNames: ["On time", "Late"] },
    fr: { unit: "élèves", rowNames: ["À pied", "En bus", "En voiture"], colNames: ["À l'heure", "En retard"] },
  },
  {
    en: { unit: "members", rowNames: ["Adults", "Children"], colNames: ["Football", "Basketball", "Tennis"] },
    fr: { unit: "adhérents", rowNames: ["Adultes", "Enfants"], colNames: ["Football", "Basket", "Tennis"] },
  },
  {
    en: { unit: "employees", rowNames: ["Women", "Men"], colNames: ["Full-time", "Part-time"] },
    fr: { unit: "salariés", rowNames: ["Femmes", "Hommes"], colNames: ["Temps plein", "Temps partiel"] },
  },
  {
    en: { unit: "vehicles", rowNames: ["New", "Used"], colNames: ["Petrol", "Diesel", "Electric"] },
    fr: { unit: "véhicules", rowNames: ["Neufs", "D'occasion"], colNames: ["Essence", "Diesel", "Électriques"] },
  },
  {
    en: { unit: "travellers", rowNames: ["One-way", "Return"], colNames: ["First class", "Second class"] },
    fr: { unit: "voyageurs", rowNames: ["Aller simple", "Aller-retour"], colNames: ["Première classe", "Seconde classe"] },
  },
  {
    en: { unit: "tickets", rowNames: ["Full price", "Reduced price"], colNames: ["Afternoon", "Evening"] },
    fr: { unit: "billets", rowNames: ["Plein tarif", "Tarif réduit"], colNames: ["Après-midi", "Soirée"] },
  },
  {
    en: { unit: "patients", rowNames: ["Vaccinated", "Not vaccinated"], colNames: ["Ill", "Not ill"] },
    fr: { unit: "patients", rowNames: ["Vaccinés", "Non vaccinés"], colNames: ["Malades", "Non malades"] },
  },
  {
    en: { unit: "books", rowNames: ["Novels", "Comics", "Non-fiction"], colNames: ["Borrowed", "Available"] },
    fr: { unit: "livres", rowNames: ["Romans", "BD", "Documentaires"], colNames: ["Empruntés", "Disponibles"] },
  },
  {
    en: { unit: "animals", rowNames: ["Dogs", "Cats"], colNames: ["Adopted", "Waiting"] },
    fr: { unit: "animaux", rowNames: ["Chiens", "Chats"], colNames: ["Adoptés", "En attente"] },
  },
  {
    en: { unit: "customers", rowNames: ["Starter", "No starter"], colNames: ["Dessert", "No dessert"] },
    fr: { unit: "clients", rowNames: ["Entrée", "Sans entrée"], colNames: ["Dessert", "Sans dessert"] },
  },
];

export const THEME_COUNT = THEMES.length;

export function theme(index: number, lang: Lang): Theme {
  return THEMES[index % THEMES.length]![lang];
}

/** A random theme, different from the one currently on screen if possible. */
export function randomTheme(
  lang: Lang,
  current: Theme,
  random: () => number = Math.random,
): Theme {
  const same = (t: Theme) =>
    t.unit === current.unit && t.rowNames.join() === current.rowNames.join();
  const start = Math.floor(random() * THEMES.length);
  const picked = theme(start, lang);
  return same(picked) ? theme(start + 1, lang) : picked;
}
