import Axios, { AxiosInstance, AxiosResponse } from 'axios';
import Cookies from 'universal-cookie';
import {
  DecisionAddressResponse,
  Decisions,
  DelegatedUsers,
  ExportDecision,
  ExportDecisionListItem,
  Form,
  Request,
  User,
} from '../types';
import { SortFields } from './constants';
import { apiBasePath, appHost } from './runtime';

type certType = 'ser' | 'vet';

const cookies = new Cookies();

interface GetAll {
  resource: string;
  page?: number | string;
  populate?: string[];
  filter?: string | any;
  query?: string | any;
  pageSize?: string;
  search?: string;
  searchFields?: string[];
  sort?: string[];
  scope?: any;
  fields?: string[];
  id?: string;
  geom?: any;
  [key: string]: any;
}

export interface GetAllResponse<T> {
  rows: T[];
  totalPages: number;
  page: number | string;
  pageSize: number;
  error?: any;
}

interface GetOne {
  resource: string;
  id?: string | any;
  populate?: string[];
  scope?: string;
  [key: string]: any;
}
interface UpdateOne {
  resource?: string;
  id?: string | number;
  params?: any;
}

interface Delete {
  resource: string;
  id: string;
}

interface Create {
  resource: string;
  params?: any;
  id?: string;
}

interface AddressSearchItem {
  id: number;
  pavad: string;
  vietove: string;
  tipas: string;
}
interface AdministrativeUnit {
  id: number;
  vardas: string;
  tipas?: string;
  trump?: string;
  chc?: number;
  chm?: number;
}

interface GyvenamojiVietove {
  id: number;
  vardas: string;
  pavad: string;
  tipas: string;
  trump: string;
  chc: number;
}

interface Gatve {
  id: number;
  vardas: string;
  tipas: string;
  trump: string;
  chc: number;
}

interface Aob {
  id: number;
  vardas: string;
  chc: number;
}

interface Apygarda {
  id: number;
  vardas: string;
}

interface AddressAobItem {
  id: number;
  pavad: string;
  vietove: string;
  tipas: string;
  nr: string;
  pat?: string;
  post: string;
  dydis: number;
  regData: string;
  lks: [number, number];
  wgs: [number, number];
  adm: AdministrativeUnit;
  sav: AdministrativeUnit;
  gyv: GyvenamojiVietove;
  gat: Gatve;
  aob: Aob;
  apg: Apygarda;
  type: 'address';
}

export interface SearchNode {
  data: AnimalNode[];
  items: number;
  page: number;
  total: number;
}

export interface AnimalNode {
  code: string;
  name: string;
  layer: number;
  last: boolean;
  displ?: string;
  parent?: string;
  codes?: string[];
  names?: string[];
}

interface AnimalGroup {
  code: 'string';
  name: 'string';
  layer: 0;
  last: 'boolean';
  displ: 'string';
  parent: 'string';
  codes: ['string'];
  names: ['string'];
  childs: [
    {
      code: 'string';
      name: 'string';
      layer: 0;
      last: true;
    },
  ];
}

class Api {
  private AuthApiAxios: AxiosInstance;

  constructor() {
    this.AuthApiAxios = Axios.create();

    this.AuthApiAxios.interceptors.request.use(
      (config) => {
        if (!config.url) {
          return config;
        }
        const token = cookies.get('token');
        if (token) {
          config.headers!.Authorization = 'Bearer ' + token;
        }

        return config;
      },
      (error) => {
        Promise.reject(error);
      },
    );
  }

  errorWrapper = async (endpoint: () => Promise<AxiosResponse<any, any>>) => {
    const { data } = await endpoint();

    return data;
  };

  get = async <T>({ resource, id, ...rest }: GetAll): Promise<GetAllResponse<T> | any> => {
    const config = {
      params: {
        ...rest,
        page: rest.page || 1,
        pageSize: rest.pageSize || 10,
      },
    };
    return this.errorWrapper(() =>
      this.AuthApiAxios.get(`${apiBasePath}/${resource}${id ? `/${id}` : ''}`, config),
    );
  };
  getAR = async <T>({ resource, id, ...rest }: GetAll): Promise<GetAllResponse<T> | any> => {
    const config = {
      params: {
        ...rest,
        top: 10,
      },
    };
    return this.errorWrapper(() =>
      this.AuthApiAxios.get(`${apiBasePath}/${resource}${id ? `/${id}` : ''}`, config),
    );
  };

  getAll = async ({ resource, id, ...rest }: GetAll) => {
    const config = {
      params: rest,
    };

    return this.errorWrapper(() =>
      this.AuthApiAxios.get(`${apiBasePath}/${resource}${id ? `/${id}` : ''}/all`, config),
    );
  };

  getOne = async ({ resource, id, populate, scope, ...rest }: GetOne) => {
    const config = {
      params: {
        ...(!!populate && { populate }),
        ...(!!scope && { scope }),
        ...rest,
      },
    };

    return this.errorWrapper(() =>
      this.AuthApiAxios.get(`${apiBasePath}/${resource}${id ? `/${id}` : ''}`, config),
    );
  };

  update = async ({ resource, id, params }: UpdateOne) => {
    return this.errorWrapper(() =>
      this.AuthApiAxios.patch(`${apiBasePath}/${resource}${id ? `/${id}` : ''}`, params),
    );
  };

  delete = async ({ resource, id }: Delete) => {
    return this.errorWrapper(() => this.AuthApiAxios.delete(`${apiBasePath}/${resource}/${id}`));
  };

  create = async ({ resource, id, params }: Create) => {
    return this.errorWrapper(() =>
      this.AuthApiAxios.post(`${apiBasePath}/${resource}${id ? `/${id}` : ''}`, params),
    );
  };

  getUserInfo = async (): Promise<User> => {
    return this.errorWrapper(() => this.AuthApiAxios.get(`${apiBasePath}/auth/me`));
  };

  logout = async () => {
    return this.errorWrapper(() => this.AuthApiAxios.post(`${apiBasePath}/auth/cancel`));
  };

  post = async ({ resource, params = {} }: Create) => {
    return this.errorWrapper(() => this.AuthApiAxios.post(`${apiBasePath}/${resource}`, params));
  };

  eGatesSign = async () => {
    return this.post({
      resource: 'auth/sign',
      params: { appHost },
    });
  };

  eGatesLogin = async (params: any) => {
    return this.post({
      resource: 'auth/login',
      params,
    });
  };

  getUi = async () => {
    return this.get({ resource: 'forms/goods/ui' });
  };

  getSchema = async () => {
    return this.get({ resource: 'forms/goods/schema' });
  };

  getForms = async () => {
    return this.getAll({ resource: 'forms', fields: ['id', 'name'] });
  };

  getEsCountries = async () => {
    return this.get({ resource: 'options/countries/es' });
  };

  getForm = async ({ id }: { id: any }) => {
    return this.get({ resource: `forms/${id}` });
  };

  getCertificateForm = async (): Promise<any> => {
    return this.get({ resource: `formTypes/certificate` });
  };

  getFoodForm = async (): Promise<any> => {
    return this.get({ resource: `formTypes/food` });
  };

  getAnimalForm = async (): Promise<any> => {
    return this.get({ resource: `formTypes/animal` });
  };

  getFormSchema = async ({ formType, form }: { formType: any; form: any }): Promise<Form> => {
    return this.get({
      resource: `formTypes/${formType}/${form}`,
    });
  };

  getCertificateRequests = async ({
    query,
    page,
    pageSize,
    sort = [SortFields.CREATED_AT],
  }: Pick<GetAll, 'query' | 'page' | 'pageSize' | 'sort'>): Promise<GetAllResponse<Request>> => {
    return await this.get({
      resource: 'reports/certificate',
      sort,
      query,
      page,
      pageSize,
    });
  };

  getFoodRequests = async ({
    query,
    page,
    pageSize,
  }: Pick<GetAll, 'query' | 'page' | 'pageSize'>): Promise<GetAllResponse<Request>> => {
    return await this.get({
      resource: 'reports/food',
      sort: [SortFields.CREATED_AT],
      query,
      page,
      pageSize,
    });
  };
  getAnimalRequests = async ({
    query,
    page,
    pageSize,
    sort = [SortFields.CREATED_AT],
  }: Pick<GetAll, 'query' | 'page' | 'pageSize' | 'sort'>): Promise<GetAllResponse<Request>> => {
    return await this.get({
      resource: 'reports/animal',
      sort,
      query,
      page,
      pageSize,
    });
  };

  getDecisions = async ({
    query,
    page,
    pageSize,
    sort = [SortFields.CREATED_AT],
  }: Pick<GetAll, 'query' | 'page' | 'pageSize' | 'sort'>): Promise<GetAllResponse<Request>> => {
    return await this.get({
      resource: 'decisions/all',
      sort,
      query,
      page,
      pageSize,
    });
  };

  getRequestHistory = async ({ page, pageSize, id }: any) =>
    await this.get({
      resource: `requests/${id}/history`,
      page,
      pageSize,
    });

  getRequest = async ({ id }: { id: string }): Promise<Request> => {
    return await this.get({
      resource: 'requests',
      populate: ['canEdit'],
      id,
    });
  };

  getDelegatedUsers = async (): Promise<DelegatedUsers[]> => {
    return await this.get({
      resource: 'auth/delegate/org/users',
    });
  };

  getDetailedDecision = async (id: string): Promise<Decisions> => {
    return await this.get({
      resource: `decisions`,
      id,
    });
  };

  getExportDecisions = async ({
    page,
    pageSize,
  }: Pick<GetAll, 'page' | 'pageSize'>): Promise<GetAllResponse<ExportDecisionListItem>> => {
    return await this.get({
      resource: 'decisions/export/all',
      page,
      pageSize,
    });
  };

  getExportDecision = async (id: string): Promise<ExportDecision> => {
    return await this.get({
      resource: 'decisions/export',
      id,
    });
  };

  getDecisionRegNo = async (id: string): Promise<DecisionAddressResponse> => {
    return await this.get({
      resource: `decisions/address?id=${id}`,
    });
  };

  getDecisionAction = async (id: string): Promise<any> => {
    return await this.get({
      resource: `decisions/action?id=${id}`,
    });
  };

  addDelegatedUsers = async (params: {
    ak: string;
    firstName: string;
    lastName: string;
  }): Promise<Form> => {
    return await this.post({
      resource: 'auth/delegate/org',
      params,
    });
  };

  removeDelegatedUsers = async (id: string): Promise<Form> => {
    return await this.delete({
      resource: 'auth/delegate/org',
      id,
    });
  };

  updateCurrentOrg = async (params: { orgCode: string }): Promise<Form> => {
    return await this.post({
      resource: 'auth/session/active-org',
      params,
    });
  };

  createRequest = async (params: any): Promise<Form> => {
    return await this.post({
      resource: 'requests',
      params,
    });
  };

  updateRequest = async (id: string, params: any): Promise<Form> => {
    return await this.update({
      resource: 'requests',
      params,
      id,
    });
  };

  deleteRequest = async (id: string): Promise<Form> => {
    return await this.delete({
      resource: 'requests',
      id,
    });
  };

  getSharePointDownloadUrl = async (itemId: string, certType: certType): Promise<string> => {
    return this.get({
      resource: `sharePoint/downloadUrl/${itemId}?certType=${certType}`,
    });
  };

  getSharePointDecisionDownloadUrl = async (
    itemId: string,
    certType: certType,
  ): Promise<string> => {
    return this.get({
      resource: `sharePoint/downloadDecisionUrl/${itemId}?certType=${certType}`,
    });
  };

  getSharePointExportCertificateDownloadUrl = async (certNo: string): Promise<string> => {
    return this.get({
      resource: `sharePoint/downloadExportCertificateUrl/${encodeURIComponent(certNo)}`,
    });
  };

  uploadFiles = async (files: File[] = [], requestId: string): Promise<any> => {
    if (!files.length) return [];

    const config = {
      headers: { 'Content-Type': 'multipart/form-data' },
    };

    try {
      const data = await Promise.all(
        files?.map(async (file) => {
          const formData = new FormData();
          formData.append('file', file);

          const { data } = await this.AuthApiAxios.post(
            `${apiBasePath}/sharePoint/upload/${requestId}`,
            formData,
            config,
          );
          return data;
        }),
      );

      return data.flat();
    } catch (e: any) {
      return { error: e.response.data.message };
    }
  };

  createFiles = async (files: File[] = [], requestId: string, certType: string): Promise<any> => {
    const config = {
      headers: { 'Content-Type': 'multipart/form-data' },
    };

    try {
      const data = await Promise.all(
        files?.map(async (file) => {
          const formData = new FormData();
          formData.append('file', file);
          const { data } = await this.AuthApiAxios.post(
            `${apiBasePath}/sharePoint/createFiles/${requestId}?fileSize=${file.size}&certType=${certType}`,
            formData,
            config,
          );
          return data;
        }),
      );
      return data.flat();
    } catch (e: any) {
      return { error: e.response.data.message };
    }
  };

  submitForm = async ({ data }) => {
    return this.post({ resource: 'forms/goods/submit', params: { data } });
  };

  getOptions = async ({ path, page, input }) => {
    return this.get({
      resource: path,
      page,
      search: input,
    });
  };

  getGyv = async (query: string): Promise<AddressSearchItem[]> => {
    return this.errorWrapper(() =>
      this.AuthApiAxios.get(`${apiBasePath}/addresses/find/gyv`, {
        params: { q: query, top: 10 },
      }),
    );
  };
  getAdr = async (gyvId: number, query: string): Promise<AddressSearchItem[]> => {
    return this.errorWrapper(() =>
      this.AuthApiAxios.get(`${apiBasePath}/addresses/find/adr`, {
        params: { gyv: gyvId, q: query, top: 10 },
      }),
    );
  };

  getAdrFromAob = async (aob: string): Promise<AddressAobItem> => {
    return this.errorWrapper(() =>
      this.AuthApiAxios.get(`${apiBasePath}/addresses/find/dst`, {
        params: { id: aob, full: true, details: true },
      }),
    );
  };

  getAnimalRoot = async () => {
    return this.errorWrapper(() =>
      this.AuthApiAxios.get(`${apiBasePath}/options/animals/root`, {}),
    );
  };

  getAnimalGroup = async (code: string): Promise<AnimalGroup> => {
    return this.errorWrapper(() =>
      this.AuthApiAxios.get(`${apiBasePath}/options/animals/animal`, {
        params: { code: code },
      }),
    );
  };

  SearchAnimalGroup = async (q: string): Promise<SearchNode> => {
    return this.errorWrapper(() =>
      this.AuthApiAxios.get(`${apiBasePath}/options/animals/search`, {
        params: { q: q },
      }),
    );
  };

  getActivities = async (): Promise<AddressSearchItem[]> => {
    return this.errorWrapper(() => this.AuthApiAxios.get(`${apiBasePath}/activities/okis`));
  };
}

export default new Api();
