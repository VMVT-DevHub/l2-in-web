export interface SgpOption {
  id: string | number;
  code: string;
  allowedCategories?: string | null;
}

interface MigrationContext {
  sgpOptions: SgpOption[];
}

interface MigrationInput {
  formType: string;
  form: string;
  data: any;
  sgpOptions?: SgpOption[];
}

type Migration = (data: Record<string, any>, context: MigrationContext) => boolean;

const SPECIES_ABBREVIATIONS = ['API', 'BLM', 'BLPF', 'BLPT', 'HYDP', 'PAP', 'PAPOTH'];
const FEED_PROTEIN_ABBREVIATIONS = ['PAPO', 'PAPNO'];
const OTHER_CODE = 'OTHER';
const COMPANY_CODE_KEY = 'imones-kodas';
const ADDRESS_MISMATCH_KEY = 'ar-nesutampa-adresas';
const ROOM_NUMBER_PATTERN = /:\d{4}\s*$/;

const isObject = (value: any): value is Record<string, any> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

const toArray = (value: any): any[] => {
  if (Array.isArray(value)) return value;
  return value === undefined || value === null ? [] : [value];
};

const clone = <T>(value: T): T => (value === undefined ? value : JSON.parse(JSON.stringify(value)));

const isEmpty = (value: any) =>
  value === undefined ||
  value === null ||
  (Array.isArray(value) && !value.length) ||
  (isObject(value) && !Object.keys(value).length);

const compact = (value: Record<string, any>) =>
  Object.fromEntries(Object.entries(value).filter(([, item]) => !isEmpty(item)));

const getCode = (label: any) =>
  String(label)
    .split(/\s+[–-]\s+/)[0]
    .trim();

const parseCategories = (value: any) =>
  String(value ?? '')
    .split(',')
    .map((category) => category.trim())
    .filter(Boolean);

const unique = (values: string[]) => [...new Set(values)];

const getLegacySgpDetails = (data: any) => {
  const details = data?.veiklos?.detalizacija;
  return isObject(details) ? details : undefined;
};

const migrateWorkplaceName: Migration = (data) => {
  const name = data?.veiklaviete?.pavadinimas;
  if (!isObject(name) || !('pavad-sutampa' in name)) return false;

  const matches = name['pavad-sutampa'];
  delete name['pavad-sutampa'];

  if (typeof matches === 'boolean' && !('pavad-nesutampa' in name)) {
    name['pavad-nesutampa'] = !matches;
  }

  return true;
};

const getPremisesType = (hasBuilding: boolean, hasRoom: boolean) => {
  if (hasBuilding && hasRoom) return 'Statinys ir patalpa';
  if (hasBuilding) return 'Statinys';
  return hasRoom ? 'Patalpa' : undefined;
};

const migratePremises: Migration = (data) => {
  const premises = data?.veiklaviete?.patalpos;
  if (!Array.isArray(premises)) return false;

  let migrated = false;

  data.veiklaviete.patalpos = premises.map((item) => {
    if (!isObject(item)) return item;
    if (!('yra-statinys' in item || 'yra-patalpa' in item || 'numeris' in item)) return item;

    migrated = true;

    const { 'yra-statinys': hasBuilding, 'yra-patalpa': hasRoom, numeris, ...rest } = item;
    const isRoomNumber = ROOM_NUMBER_PATTERN.test(numeris);

    return compact({
      'statinys-patalpa': getPremisesType(!!hasBuilding, !!hasRoom || isRoomNumber),
      [isRoomNumber ? 'patalpa-numeris' : 'statinys-numeris']: numeris,
      ...rest,
    });
  });

  return migrated;
};

const migrateSgpDetails: Migration = (data, { sgpOptions }) => {
  const details = getLegacySgpDetails(data);
  if (!details) return false;

  const codes = unique(toArray(details['sgp-kodas']).map(getCode).filter(Boolean));
  const categories = unique(
    toArray(details.kategorija)
      .map((category) => String(category).match(/\d+/)?.[0] || '')
      .filter(Boolean),
  );
  const abbreviations = unique(toArray(details['sgp-santrupa']).map(getCode).filter(Boolean));
  const species = details['gyvunu-rusys'];
  const speciesDetails = isEmpty(species)
    ? {}
    : Object.fromEntries(
        abbreviations
          .filter((abbreviation) => SPECIES_ABBREVIATIONS.includes(abbreviation))
          .map((abbreviation) => [abbreviation, { 'gyvunu-rusis': species }]),
      );

  const toItem = (code?: string) => {
    const option = sgpOptions.find((item) => item.code === code);
    const allowedCategories = parseCategories(option?.allowedCategories);

    return compact({
      'sgp-kodas-id': option ? String(option.id) : undefined,
      'sgp-kodas': option?.code,
      allowedCategories: option?.allowedCategories ?? undefined,
      'sgp-kodas-kita': option?.code === OTHER_CODE ? details['sgp-kodas-kita'] : undefined,
      kategorija: allowedCategories.length
        ? categories.filter((category) => allowedCategories.includes(category))
        : categories,
      'sgp-santrupa': abbreviations,
      'sgp-detail': speciesDetails,
      'sgp-santrupa-kita': abbreviations.includes(OTHER_CODE)
        ? details['sgp-santrupa-kita']
        : undefined,
      'gyvunu-rusys': species,
    });
  };

  data.veiklos.detalizacija = clone((codes.length ? codes : [undefined]).map(toItem));

  return true;
};

const migrateFeedDetails: Migration = (data) => {
  const items = data?.veiklos?.['pasaru-detalizacija-68'];
  if (!Array.isArray(items)) return false;

  let migrated = false;

  data.veiklos['pasaru-detalizacija-68'] = items.map((item) => {
    if (!isObject(item) || !('sgpg' in item || 'gyvunas' in item)) return item;

    migrated = true;

    const { sgpg, gyvunas, ...rest } = item;
    const animals = toArray(gyvunas);

    if (rest.psgp === undefined && sgpg !== undefined) rest.psgp = sgpg;
    if (!animals.length) return rest;

    if (toArray(rest.psgp).includes('PAP')) {
      rest['psgp-detail'] = { PAP: { gyvunas: [...animals] }, ...rest['psgp-detail'] };
    }

    const feedAbbreviations = toArray(rest['pasaro-santrupa']).filter((abbreviation) =>
      FEED_PROTEIN_ABBREVIATIONS.includes(abbreviation),
    );

    if (feedAbbreviations.length) {
      rest['pasaro-santrupa-detail'] = {
        ...Object.fromEntries(
          feedAbbreviations.map((abbreviation) => [abbreviation, { gyvunas: [...animals] }]),
        ),
        ...rest['pasaro-santrupa-detail'],
      };
    }

    return rest;
  });

  return migrated;
};

const migrateProductBatches: Migration = (data) => {
  if (!Array.isArray(data?.prekes)) return false;

  let migrated = false;

  data.prekes = data.prekes.map((item) => {
    if (!isObject(item)) return item;
    if (!('partijos-numeris' in item || 'tinkamumo-naudoti-terminas' in item)) return item;

    migrated = true;

    const {
      'partijos-numeris': batchNumber,
      'tinkamumo-naudoti-terminas': expirationDate,
      ...rest
    } = item;

    if (Array.isArray(rest.partijos)) return rest;

    return {
      ...rest,
      partijos: [
        compact({
          'partijos-numeris': isEmpty(batchNumber) ? undefined : String(batchNumber),
          'tinkamumo-naudoti-terminas': expirationDate,
        }),
      ],
    };
  });

  return migrated;
};

const migrateFeeConfirmation: Migration = (data) => {
  const documents = data?.dokumentai;
  if (!isObject(documents) || !('patvirtinu-rinkliava' in documents)) return false;

  delete documents['patvirtinu-rinkliava'];

  return true;
};

const migrations: Record<string, Migration[]> = {
  'animal/create': [migrateWorkplaceName, migratePremises, migrateSgpDetails, migrateFeedDetails],
  'certificate/goods': [migrateProductBatches, migrateFeeConfirmation],
  'certificate/animals': [migrateFeeConfirmation],
};

const getMigrations = ({ formType, form }: Pick<MigrationInput, 'formType' | 'form'>) =>
  migrations[`${formType}/${form}`] || [];

export const needsSgpOptions = ({ formType, form, data }: MigrationInput) =>
  getMigrations({ formType, form }).includes(migrateSgpDetails) &&
  toArray(getLegacySgpDetails(data)?.['sgp-kodas']).length > 0;

const trimCompanyCodes = (value: any): boolean => {
  if (!value || typeof value !== 'object') return false;

  return Object.entries(value)
    .map(([key, item]) => {
      if (key !== COMPANY_CODE_KEY || typeof item !== 'string') return trimCompanyCodes(item);

      value[key] = item.trim();
      return value[key] !== item;
    })
    .some(Boolean);
};

const removeIndividualAddressFlag = (data: Record<string, any>): boolean => {
  const address = data.veiklaviete?.adresas;
  const companyCode = data.pareiskejas?.['atsakingas-asmuo']?.ja;

  if (typeof companyCode === 'string') return false;
  if (!isObject(address) || !(ADDRESS_MISMATCH_KEY in address)) return false;

  delete address[ADDRESS_MISMATCH_KEY];

  return true;
};

export const migrateRequestData = ({ formType, form, data, sgpOptions = [] }: MigrationInput) => {
  if (!isObject(data)) return { data, migrated: false };

  const migratedData = clone(data);
  const migrated = getMigrations({ formType, form })
    .map((migrate) => migrate(migratedData, { sgpOptions }))
    .some(Boolean);
  const cleaned = [
    trimCompanyCodes(migratedData),
    formType === 'animal' && form === 'create' && removeIndividualAddressFlag(migratedData),
  ].some(Boolean);

  return { data: migrated || cleaned ? migratedData : data, migrated };
};
