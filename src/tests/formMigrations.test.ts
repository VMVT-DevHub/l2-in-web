import { describe, expect, it } from 'vitest';
import { migrateRequestData, needsSgpOptions } from '../utils/formMigrations';

const sgpOptions = [
  { id: '1', code: 'BIOGP', allowedCategories: '2, 3' },
  { id: '3', code: 'COLL', allowedCategories: '1, 2, 3' },
  { id: '27', code: 'OTHER', allowedCategories: '1, 2, 3' },
];

const legacyAnimalData = () => ({
  veiklaviete: { pavadinimas: { 'pavad-sutampa': false, pavadinimas: 'Filialas' } },
  veiklos: {
    veikla: '25',
    detalizacija: {
      'sgp-kodas': [
        'COLL – šalutinių gyvūninių produktų surinkimo įmonė',
        'BIOGP – biodujų gamybos įmonė',
      ],
      'sgp-kodas-id': 3,
      kategorija: ['1 kategorija', '3 kategorija'],
      'gyvunu-rusys': { id: 12 },
      'sgp-santrupa': [
        'BLM – kraujo miltai (3 kategorija; nurodykite gyvūnų rūšį)',
        'CAD – gyvūnų, išskyrus gyvūnus augintinius, gaišenos',
        'OTHER – kiti produktai (nurodykite)',
      ],
      'sgp-santrupa-kita': 'Kita',
    },
    'pasaru-detalizacija-68': [
      {
        'pasaru-kodas': 'FEED M',
        sgpg: ['PAP'],
        'pasaro-santrupa': ['PAPO'],
        gyvunas: ['Kiaulės'],
      },
      { 'pasaru-kodas': 'FEED S' },
    ],
  },
});

describe('migrateRequestData', () => {
  it('upgrades legacy animal create data', () => {
    const input = { formType: 'animal', form: 'create', data: legacyAnimalData() };

    expect(needsSgpOptions(input)).toBe(true);

    const { data, migrated } = migrateRequestData({ ...input, sgpOptions });

    expect(migrated).toBe(true);
    expect(input.data).toEqual(legacyAnimalData());
    expect(data.veiklaviete.pavadinimas).toEqual({
      pavadinimas: 'Filialas',
      'pavad-nesutampa': true,
    });
    expect(data.veiklos.detalizacija).toEqual([
      {
        'sgp-kodas-id': '3',
        'sgp-kodas': 'COLL',
        allowedCategories: '1, 2, 3',
        kategorija: ['1', '3'],
        'sgp-santrupa': ['BLM', 'CAD', 'OTHER'],
        'sgp-detail': { BLM: { 'gyvunu-rusis': { id: 12 } } },
        'sgp-santrupa-kita': 'Kita',
        'gyvunu-rusys': { id: 12 },
      },
      {
        'sgp-kodas-id': '1',
        'sgp-kodas': 'BIOGP',
        allowedCategories: '2, 3',
        kategorija: ['3'],
        'sgp-santrupa': ['BLM', 'CAD', 'OTHER'],
        'sgp-detail': { BLM: { 'gyvunu-rusis': { id: 12 } } },
        'sgp-santrupa-kita': 'Kita',
        'gyvunu-rusys': { id: 12 },
      },
    ]);
    expect(data.veiklos['pasaru-detalizacija-68']).toEqual([
      {
        'pasaru-kodas': 'FEED M',
        psgp: ['PAP'],
        'psgp-detail': { PAP: { gyvunas: ['Kiaulės'] } },
        'pasaro-santrupa': ['PAPO'],
        'pasaro-santrupa-detail': { PAPO: { gyvunas: ['Kiaulės'] } },
      },
      { 'pasaru-kodas': 'FEED S' },
    ]);
  });

  it('turns an empty legacy detail object into an empty list item', () => {
    const input = {
      formType: 'animal',
      form: 'create',
      data: {
        veiklaviete: { pavadinimas: { 'pavad-sutampa': true } },
        veiklos: { detalizacija: { 'sgp-kodas': [], kategorija: [] } },
      },
    };

    expect(needsSgpOptions(input)).toBe(false);

    const { data } = migrateRequestData(input);

    expect(data.veiklos.detalizacija).toEqual([{}]);
    expect(data.veiklaviete.pavadinimas).toEqual({ 'pavad-nesutampa': false });
  });

  it('drops an activity code that no longer exists', () => {
    const { data } = migrateRequestData({
      formType: 'animal',
      form: 'create',
      data: { veiklos: { detalizacija: { 'sgp-kodas': ['GONE – nebenaudojamas kodas'] } } },
      sgpOptions,
    });

    expect(data.veiklos.detalizacija).toEqual([{}]);
  });

  it('upgrades legacy goods certificate data', () => {
    const { data, migrated } = migrateRequestData({
      formType: 'certificate',
      form: 'goods',
      data: {
        prekes: [
          {
            pavadinimas: 'Sūris',
            'partijos-numeris': 11111,
            'tinkamumo-naudoti-terminas': '2026-12-31',
          },
          { pavadinimas: 'Sviestas' },
        ],
        dokumentai: {
          apmokejimas: { url: 'https://example.com/pavedimas.pdf', name: 'pavedimas.pdf' },
          'patvirtinu-rinkliava': { 'sumoketa-rinkliava': true, 'mokejimo-nr': '123' },
          sutikimas: true,
        },
      },
    });

    expect(migrated).toBe(true);
    expect(data.prekes).toEqual([
      {
        pavadinimas: 'Sūris',
        partijos: [{ 'partijos-numeris': '11111', 'tinkamumo-naudoti-terminas': '2026-12-31' }],
      },
      { pavadinimas: 'Sviestas' },
    ]);
    expect(data.dokumentai).toEqual({
      apmokejimas: { url: 'https://example.com/pavedimas.pdf', name: 'pavedimas.pdf' },
      sutikimas: true,
    });
  });

  it('removes the fee confirmation from animal certificates', () => {
    const { data, migrated } = migrateRequestData({
      formType: 'certificate',
      form: 'animals',
      data: {
        dokumentai: {
          'patvirtinu-rinkliava': { 'sumoketa-rinkliava': true, 'mokejimo-nr': '123' },
        },
      },
    });

    expect(migrated).toBe(true);
    expect(data.dokumentai).toEqual({});
  });

  it('keeps the payment document on animal certificates', () => {
    const current = {
      dokumentai: { apmokejimas: { url: 'https://example.com/pavedimas.pdf' } },
    };
    const result = migrateRequestData({ formType: 'certificate', form: 'animals', data: current });

    expect(result).toEqual({ data: current, migrated: false });
  });

  it('upgrades legacy premises data', () => {
    const { data, migrated } = migrateRequestData({
      formType: 'animal',
      form: 'create',
      data: {
        veiklaviete: {
          patalpos: [
            { 'yra-statinys': true, 'yra-patalpa': false, 'statinys-numeris': '1992-0002-6026' },
            { 'yra-patalpa': true, 'patalpa-numeris': '7999-6012-3011' },
            { 'yra-statinys': true, 'yra-patalpa': true },
            { 'yra-statinys': false, 'yra-patalpa': false, paskirtis: 'Paslaugų' },
            { numeris: '1993-2003-4019:0003' },
            { numeris: '1993-2003-4019' },
            { 'statinys-patalpa': 'Patalpa', 'patalpa-numeris': '2' },
          ],
        },
      },
    });

    expect(migrated).toBe(true);
    expect(data.veiklaviete.patalpos).toEqual([
      { 'statinys-patalpa': 'Statinys', 'statinys-numeris': '1992-0002-6026' },
      { 'statinys-patalpa': 'Patalpa', 'patalpa-numeris': '7999-6012-3011' },
      { 'statinys-patalpa': 'Statinys ir patalpa' },
      { paskirtis: 'Paslaugų' },
      { 'statinys-patalpa': 'Patalpa', 'patalpa-numeris': '1993-2003-4019:0003' },
      { 'statinys-numeris': '1993-2003-4019' },
      { 'statinys-patalpa': 'Patalpa', 'patalpa-numeris': '2' },
    ]);
  });

  it('trims company codes without marking the request as migrated', () => {
    const { data, migrated } = migrateRequestData({
      formType: 'certificate',
      form: 'goods',
      data: {
        'pakrovimo-vieta': { asmuo: { 'imones-kodas': '\t171757754 ' } },
        siunta: { asmuo: { 'imones-kodas': ' HRB 12345 ' } },
        prekes: [{ asmuo: { 'imones-kodas': '169985213 ' } }],
      },
    });

    expect(migrated).toBe(false);
    expect(data).toEqual({
      'pakrovimo-vieta': { asmuo: { 'imones-kodas': '171757754' } },
      siunta: { asmuo: { 'imones-kodas': 'HRB 12345' } },
      prekes: [{ asmuo: { 'imones-kodas': '169985213' } }],
    });
  });

  it('removes the address mismatch flag only for individuals', () => {
    const migrate = (ja: string | null) =>
      migrateRequestData({
        formType: 'animal',
        form: 'create',
        data: {
          pareiskejas: { 'atsakingas-asmuo': { ja } },
          veiklaviete: {
            adresas: { 'ar-bus-koordinates': false, 'ar-nesutampa-adresas': false },
          },
        },
      });

    expect(migrate(null).migrated).toBe(false);
    expect(migrate(null).data.veiklaviete.adresas).toEqual({ 'ar-bus-koordinates': false });
    expect(migrate('120545849').data.veiklaviete.adresas).toEqual({
      'ar-bus-koordinates': false,
      'ar-nesutampa-adresas': false,
    });
  });

  it('leaves current data and other forms untouched', () => {
    const current = {
      veiklaviete: { pavadinimas: { 'pavad-nesutampa': false, pavadinimas: 'UAB' } },
      veiklos: {
        detalizacija: [{ 'sgp-kodas-id': '3', 'sgp-kodas': 'COLL', kategorija: ['1'] }],
        'pasaru-detalizacija-68': [{ 'pasaru-kodas': 'FEED M', psgp: ['PAP'] }],
      },
    };
    const upgraded = migrateRequestData({ formType: 'animal', form: 'create', data: current });
    const other = migrateRequestData({
      formType: 'food',
      form: 'create',
      data: { dokumentai: { apmokejimas: [] } },
    });

    expect(upgraded).toEqual({ data: current, migrated: false });
    expect(upgraded.data).toBe(current);
    expect(other.migrated).toBe(false);
  });
});
