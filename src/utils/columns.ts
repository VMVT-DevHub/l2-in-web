export const certificateColumns = {
  no: { show: true, label: 'Prašymo Nr.' },
  exportCertificateNo: { show: true, label: 'Sertifikato Nr.' },
  certType: { show: true, label: 'Sertifikato tikrinimas' },
  formTitle: { show: true, label: 'Rūšis' },
  productNames: { show: true, label: 'Prekės pavadinimas' },
  importingCountry: { show: true, label: 'Šalis importuotoja' },
  productAmount: { show: true, label: 'Kiekis' },
  date: { show: true, label: 'Data' },
  submitter: { show: true, label: 'Autorius' },
  status: { show: true, label: 'Statusas' },
};

export const foodRequestColumns = {
  no: { show: true, label: 'Prašymo Nr.' },
  reason: { show: true, label: 'Tikslas' },
  subject: { show: true, label: 'Maisto tvarkymo subjektas' },
  date: { show: true, label: 'Data' },
  submitter: { show: true, label: 'Pateikė' },
  status: { show: true, label: 'Būsena' },
};

export const animalRequestColumns = {
  no: { show: true, label: 'Prašymo Nr.' },
  reason: { show: true, label: 'Tikslas' },
  actionPlace: { show: true, label: 'Veiklavietės pavadinimas' },
  action: { show: true, label: 'Veikla' },
  date: { show: true, label: 'Data' },
  submitter: { show: true, label: 'Pateikė' },
  status: { show: true, label: 'Būsena' },
};

export const animalDecisionColumns = {
  no: { show: true, label: 'Registracijos/patvirtinimo Nr.' },
  type: { show: true, label: 'Prašymo pavadinimas' },
  actionPlaceTitle: { show: true, label: 'Veiklavietės pavadinimas' },
  address: { show: true, label: 'Veiklavietės adresas' },
  actionTitle: { show: true, label: 'Veiklos pavadinimas' },
  date: { show: true, label: 'Suteikimo data' },
  decider: { show: true, label: 'Pateikė' },
  status: { show: true, label: 'Statusas' },
};

export const exportDecisionColumns = {
  no: { show: true, label: 'Sertifikato Nr.' },
  date: { show: true, label: 'Išdavimo data' },
  receiverName: { show: true, label: 'Gavėjas' },
  destinationCountry: { show: true, label: 'Paskirties šalis' },
  purpose: { show: true, label: 'Paskirtis' },
  issuePlace: { show: true, label: 'Išdavė' },
};
