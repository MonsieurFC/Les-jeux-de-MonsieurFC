// Jauge du culte impérial (GDD #5 R-J) — compteur pur, sans état propre.
// N = jalons atteints (bâtiments + événements). Jamais de régression, jamais au-delà du total.

export class Jauge {
  constructor(total) {
    this.total = total;
    this.N = 0;
  }

  ajouter() {
    if (this.N >= this.total) {
      // EC9 GDD #5 : notification de trop → ignorée, log d'erreur.
      console.error(`Jauge : jalon refusé — saturation à ${this.total}/${this.total}`);
      return false;
    }
    this.N += 1;
    return true;
  }

  get pleine() {
    return this.N === this.total;
  }

  reset() {
    this.N = 0;
  }
}
