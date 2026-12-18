import AnimalRequests from '../Pages/AnimalRequests';
import AnimalRequestsDecisions from '../Pages/AnimalRequestsDecisions';
import Certificates from '../Pages/Certificates';
import Decisions from '../Pages/Decisions';
import ExportDecision from '../Pages/ExportDecision';
import ExportDecisions from '../Pages/ExportDecisions';
import FoodRequests from '../Pages/FoodRequests';
import Form from '../Pages/Form';
import JAselection from '../Pages/JAselection';
import { isVksPortal } from '../utils/runtime';

const showAllRequests = import.meta.env.VITE_SHOW_ALL_REQUESTS === 'true';

export const slugs = {
  selectOrg: '/organizacija',
  certificates: `/sertifikatai`,
  decisions: `/sprendimai`,
  certificateRequest: (form: string, requestId: string) => `/sertifikatai/${form}/${requestId}`,
  exportDecisions: `/isduoti-sertifikatai`,
  exportDecision: (decisionId: string) => `/isduoti-sertifikatai/${decisionId}`,

  foodRequests: `/maisto-tvarkymas`,
  foodRequest: (form: string, requestId: string) => `/maisto-tvarkymas/${form}/${requestId}`,

  animalRequests: `/veterinarines-kontroles-subjektai`,
  animalRequest: (form: string, requestId: string) =>
    `/veterinarines-kontroles-subjektai/${form}/${requestId}`,

  profile: '/profilis',
  cantLogin: '/negalima-jungtis',
  login: '/prisijungimas',

  decision: (decisionId: string) => `/sprendimai/${decisionId}`,
};

export const portalTabs = {
  requests: isVksPortal ? slugs.animalRequests : slugs.certificates,
  decisions: isVksPortal ? slugs.decisions : slugs.exportDecisions,
  decisionsLabel: isVksPortal ? 'Sprendimai' : 'Sertifikatai',
  showDecisions: isVksPortal || showAllRequests,
};

export const routes = [
  {
    slug: slugs.selectOrg,
    component: <JAselection />,
  },
  ...(!isVksPortal
    ? [
        {
          title: 'Eksporto sertifikatai',
          slug: slugs.certificates,
          component: <Certificates />,
          sidebar: true,
        },
        {
          slug: slugs.certificateRequest(':form', ':requestId'),
          component: <Form formType={'certificate'} copyEnabled={true} />,
        },
        ...(showAllRequests
          ? [
              {
                title: 'Sertifikatai',
                slug: slugs.exportDecisions,
                component: <ExportDecisions />,
                decisions: true,
              },
              {
                slug: slugs.exportDecision(':decisionId'),
                component: <ExportDecision />,
              },
            ]
          : []),
      ]
    : []),
  ...(isVksPortal
    ? [
        {
          title: 'Veterinarinės kontrolės subjektų prašymai',
          slug: slugs.animalRequests,
          component: <AnimalRequests />,
          sidebar: true,
        },
        {
          slug: slugs.animalRequest(':form', ':requestId'),
          component: <Form formType={'animal'} copyEnabled={false} />,
        },
        {
          title: 'Veterinarinės kontrolės subjektų sprendimai',
          slug: slugs.decisions,
          component: <AnimalRequestsDecisions />,
          decisions: true,
        },
        {
          slug: slugs.decision(':decisionId'),
          component: <Decisions />,
        },
      ]
    : []),
  // ...(showAllRequests
  //   ? [
  //       {
  //         title: 'Maisto tvarkymo subjektų prašymai',
  //         slug: slugs.foodRequests,
  //         component: <FoodRequests />,
  //         sidebar: true,
  //       },
  //       {
  //         slug: slugs.foodRequest(':form', ':requestId'),
  //         component: <Form formType={'food'} copyEnabled={false} />,
  //       }

  //     ]
  //   : []),
];
