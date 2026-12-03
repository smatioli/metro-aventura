import { describe, expect, it } from "vitest";
import { distinctKeys, driveChoices, nextStation, nextView, resumeStationIndex, routeFor, shuffleOutOfOrder, shuffleSeeded, speedAtProgress } from "./game-state";
import { companies, connectingLines, cptmFleetMatrix, firstSyllable, firstSyllableFor, lines, platformSideFor, platformSides, syllabify, syllablesFor } from "./data";

describe("journey rules", () => {
  it("offers TIC Trens with the Rubi line and Series 9500", () => {
    expect(companies.find(company => company.id === "tictrens")?.name).toBe("TIC Trens");
    const rubi = lines.filter(line => line.companyId === "tictrens");
    expect(rubi.map(line => line.id)).toEqual(["7"]);
    expect(rubi[0].fleets).toEqual(["9500"]);
    expect(lines.filter(line => line.companyId === "cptm").map(line => line.id)).not.toContain("7");
  });

  it("cycles through views in both directions", () => {
    expect(nextView("side", 1)).toBe("interior");
    expect(nextView("side", -1)).toBe("cab");
  });

  it("stops at the end of a route", () => {
    expect(nextStation(1, 1, 3)).toBe(2);
    expect(nextStation(2, 1, 3)).toBeNull();
  });

  it("reverses stations for the opposite direction", () => {
    expect(routeFor(["A", "B", "C"], -1)).toEqual(["C", "B", "A"]);
  });

  it("contains every station in the prototype routes", () => {
    expect(lines.map(line => line.stations.length)).toEqual([23, 22, 18, 11, 17, 17, 22, 21, 15, 17, 13, 3, 14, 7]);
  });

  it("includes the Linha 2 extension from Vila Prudente to Penha in geographic order", () => {
    const stations = lines.find(line => line.id === "2")!.stations;
    expect(routeFor(stations, -1).slice(-9)).toEqual([
      "Vila Prudente", "Orfanato", "Santa Clara", "Anália Franco", "Vila Formosa",
      "Santa Isabel", "Guilherme Giorgi", "Aricanduva", "Penha"
    ]);
    expect(routeFor(stations, 1)[0]).toBe("Penha");
    expect(routeFor(stations, 1).at(-1)).toBe("Vila Madalena");
    expect(connectingLines("Penha", "2").map(line => line.id)).toEqual(["3"]);
    expect(connectingLines("Penha", "3").map(line => line.id)).toEqual(["2"]);
  });

  it("resumes Linha 2 saves made before the extension in either direction", () => {
    const stations = lines.find(line => line.id === "2")!.stations;
    const saved = { lineId: "2", fleetId: "A", stationIndex: 1 } as const;
    const westbound = routeFor(stations, 1);
    const eastbound = routeFor(stations, -1);
    expect(westbound[resumeStationIndex({ ...saved, direction: 1 }, westbound)]).toBe("Sacomã");
    expect(eastbound[resumeStationIndex({ ...saved, direction: -1 }, eastbound)]).toBe("Clínicas");
    expect(eastbound[resumeStationIndex({ ...saved, direction: -1, stationIndex: 13 }, eastbound)]).toBe("Orfanato");
  });

  it("includes the Linha 15 extensions in geographic order in both directions", () => {
    const stations = lines.find(line => line.id === "15")!.stations;
    expect(routeFor(stations, 1).slice(0, 2)).toEqual(["Ipiranga", "Vila Prudente"]);
    expect(routeFor(stations, 1).slice(-3)).toEqual(["Jardim Colonial", "Boa Esperança", "Jacu-Pêssego"]);
    expect(routeFor(stations, -1).slice(0, 3)).toEqual(["Jacu-Pêssego", "Boa Esperança", "Jardim Colonial"]);
    expect(routeFor(stations, -1).slice(-2)).toEqual(["Vila Prudente", "Ipiranga"]);
  });

  it("resumes Linha 15 saves made before the expansion from the same completed station", () => {
    const stations = lines.find(line => line.id === "15")!.stations;
    const eastbound = routeFor(stations, 1);
    const westbound = routeFor(stations, -1);
    expect(eastbound[resumeStationIndex({ lineId: "15", fleetId: "M", direction: 1, stationIndex: 0 }, eastbound)]).toBe("Oratório");
    expect(westbound[resumeStationIndex({ lineId: "15", fleetId: "M", direction: -1, stationIndex: 0 }, westbound)]).toBe("São Mateus");
  });

  it("resumes newer saves using the completed station name", () => {
    const stations = lines.find(line => line.id === "15")!.stations;
    const route = routeFor(stations, 1);
    const saved = { lineId: "15", fleetId: "M", direction: 1, stationIndex: 0, stationName: "Boa Esperança" } as const;
    expect(route[resumeStationIndex(saved, route)]).toBe("Jacu-Pêssego");
  });

  it("uses the approved fleet matrix", () => {
    expect(lines.map(line => line.fleets)).toEqual([
      ["E", "I", "J", "K", "L"],
      ["A", "I", "J", "L"],
      ["G", "H", "K"],
      ["400"],
      ["500"],
      ["9500"],
      ["8900", "7000"],
      ["8900", "7000", "P"],
      ["8500", "7500", "2070"],
      ["8000", "8500"],
      ["7000", "8500", "9000"],
      ["2500"],
      ["M", "S"],
      ["N"]
    ]);
  });

  it("stores the approved CPTM fleet matrix", () => {
    expect(cptmFleetMatrix).toEqual({
      "7": ["9500"], "8": ["8900", "7000"], "9": ["8900", "7000", "P"],
      "10": ["8500", "7500", "2070"], "11": ["8000", "8500"],
      "12": ["7000", "8500", "9000"], "13": ["2500"]
    });
  });

  it("accelerates, cruises and stops during a segment", () => {
    expect(speedAtProgress(0)).toBe(0);
    expect(speedAtProgress(0.125)).toBe(35);
    expect(speedAtProgress(0.5)).toBe(70);
    expect(speedAtProgress(1)).toBe(0);
  });

  it("always selects two different driving keys", () => {
    expect(distinctKeys(["A", "S", "P"], 0, 0)).toEqual(["A", "S"]);
    expect(distinctKeys(["A", "S", "P"], 1, 2)).toEqual(["S", "P"]);
  });

  it("builds a 3-option touch choice that always includes the correct key once", () => {
    const pool = ["A", "S", "D", "F", "J", "K", "L", "P"];
    for (let seed = 0; seed < pool.length; seed++) {
      const options = driveChoices(pool, "A", seed);
      expect(options).toHaveLength(3);
      expect(options.filter(key => key === "A")).toHaveLength(1);
      expect(new Set(options).size).toBe(3);
    }
  });

  it("configures a valid platform side for every station", () => {
    for (const line of lines) {
      expect(Object.keys(platformSides[line.id])).toHaveLength(line.stations.length);
      for (const station of line.stations) expect(["right", "left"]).toContain(platformSideFor(line.id, station));
    }
  });

  it("guesses a reasonable first syllable for known station names", () => {
    expect(firstSyllable("Sé")).toBe("Sé");
    expect(firstSyllable("Luz")).toBe("Luz");
    expect(firstSyllable("Tiradentes")).toBe("Ti");
    expect(firstSyllable("Tucuruvi")).toBe("Tu");
    expect(firstSyllable("Paulista")).toBe("Pau");
    expect(firstSyllable("Higienópolis-Mackenzie")).toBe("Hi");
    expect(firstSyllable("Palmeiras-Barra Funda")).toBe("Pal");
    expect(firstSyllable("Fradique Coutinho")).toBe("Fra");
    expect(firstSyllable("Quitaúna")).toBe("Qui");
    expect(firstSyllable("Ana Rosa")).toBe("A");
  });

  it("produces a non-empty first syllable for every station in the game", () => {
    for (const line of lines) {
      for (const station of line.stations) expect(firstSyllableFor(station).length).toBeGreaterThan(0);
    }
  });

  it("finds the other lines that stop at a shared station", () => {
    const tamanduatei = connectingLines("Tamanduateí", "2");
    expect(tamanduatei.map(item => item.id)).toEqual(["10"]);

    const luz = connectingLines("Luz", "1");
    expect(luz.map(item => item.id).sort()).toEqual(["10", "11", "4"]);
  });

  it("returns no connections for a station served by only one line", () => {
    expect(connectingLines("Jabaquara", "1")).toEqual([]);
  });

  it("splits a full station name into its syllables in order", () => {
    expect(syllabify("Tamanduateí")).toEqual(["Ta", "man", "dua", "teí"]);
    expect(syllabify("Sé")).toEqual(["Sé"]);
  });

  it("produces syllables for every station in the game", () => {
    for (const line of lines) {
      for (const station of line.stations) {
        const syllables = syllablesFor(station);
        expect(syllables.length).toBeGreaterThan(0);
        expect(syllables.join("")).toBe(station.replace(/[^\p{L}]/gu, ""));
      }
    }
  });

  it("shuffles deterministically for a given seed", () => {
    expect(shuffleSeeded(["a", "b", "c", "d"], 42)).toEqual(shuffleSeeded(["a", "b", "c", "d"], 42));
    expect(new Set(shuffleSeeded(["a", "b", "c", "d"], 42))).toEqual(new Set(["a", "b", "c", "d"]));
  });

  it("never leaves a shuffled sequence in its original order when it could avoid it", () => {
    for (let seed = 0; seed < 20; seed++) {
      expect(shuffleOutOfOrder(["Ta", "man", "dua", "teí"], seed)).not.toEqual(["Ta", "man", "dua", "teí"]);
    }
  });
});
