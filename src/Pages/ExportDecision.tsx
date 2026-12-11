import { Button } from '@aplinkosministerija/design-system';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import BackButton from '../components/BackButton';
import Group from '../components/Group';
import GroupParagraph from '../components/GroupParagraph';
import Loader from '../components/Loader';
import { ExportDecisionBatch, ExportDecisionProduct } from '../types';
import api from '../utils/api';
import { handleError } from '../utils/functions';
import { slugs } from '../utils/routes';

const formatDate = (date?: string | null) => (date ? format(new Date(date), 'yyyy-MM-dd') : '-');

const formatBatches = (batches?: ExportDecisionBatch[]) =>
  (batches || [])
    .map((batch) => {
      const no = batch['partijos-numeris'] || '-';
      const validUntil = batch['tinkamumo-naudoti-terminas'];
      return validUntil ? `${no} (tinka iki ${validUntil})` : no;
    })
    .join(', ') || '-';

const ExportDecision = () => {
  const { decisionId = '' } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ['exportDecision', decisionId],
    queryFn: () => api.getExportDecision(decisionId),
    onError: handleError,
    refetchOnWindowFocus: false,
  });

  if (isLoading) return <Loader />;

  const products: ExportDecisionProduct[] = Array.isArray(data?.products)
    ? data?.products || []
    : [];

  const handleDownloadFile = async (certNo: string) => {
    try {
      const url = await api.getSharePointExportCertificateDownloadUrl(certNo);
      window.open(url, '_blank');
    } catch (error) {
      toast.error('Nepavyko atsisiųsti. Pabandykite vėliau');
    }
  };

  return (
    <Container>
      <BackButton backRoute={slugs.exportDecisions} />
      <Title>{`Eksporto sertifikatas ${data?.no || ''}`}</Title>
      {data?.no && (
        <ButtonContainer>
          <Button onClick={() => handleDownloadFile(data.no as string)}>{'Atsisiųsti'}</Button>
        </ButtonContainer>
      )}

      <Group
        title={'Sertifikato duomenys'}
        questions={['Sertifikato numeris', 'Išdavimo data', 'Išdavimo vieta', 'Paskirtis']}
        answers={[
          data?.no || '-',
          formatDate(data?.date),
          data?.issuePlace || '-',
          data?.purpose || '-',
        ]}
      />
      <Group
        title={'Siuntėjo duomenys'}
        questions={['Pavadinimas', 'Adresas', 'Registracijos / patvirtinimo numeris']}
        answers={[
          data?.sender?.name || '-',
          data?.sender?.address || '-',
          data?.sender?.regNo || '-',
        ]}
      />
      <Group
        title={'Gavėjo duomenys'}
        questions={['Pavadinimas', 'Adresas', 'Paskirties šalis']}
        answers={[
          data?.receiver?.name || '-',
          data?.receiver?.address || '-',
          data?.destinationCountry || '-',
        ]}
      />
      <Group
        title={'Transportavimo duomenys'}
        questions={[
          'Pakrovimo vieta',
          'Transporto priemonė',
          'Transporto priemonės numeris',
          'Laikymo sąlygos',
        ]}
        answers={[
          data?.loadingPlace || '-',
          data?.transport || '-',
          data?.transportNo || '-',
          data?.storageConditions || '-',
        ]}
      />
      {products.map((product, index) => (
        <Group
          key={`${product['prod-id'] ?? 'product'}-${index}`}
          title={products.length > 1 ? `Produktas ${index + 1}` : 'Produktas'}
          questions={[
            'Pavadinimas',
            'Gamintojas',
            'Gamintojo adresas',
            'Kilmės šalis',
            'Pakuotės tipas',
            'Pakuočių skaičius',
            'Masė neto, kg',
            'Partijos',
          ]}
          answers={[
            product.pavadinimas || '-',
            product.gamintojas || '-',
            product['gamintojo-adresas'] || '-',
            product['kilmes-salis'] || '-',
            product['pakuotes-tipas'] || '-',
            product['pakuociu-skaicius'] ?? '-',
            product['mase-neto'] ?? '-',
            formatBatches(product.partijos),
          ]}
        />
      ))}
      <GroupParagraph
        title={'Kita informacija'}
        display={!!data?.otherInfo}
        text={data?.otherInfo || '-'}
      />
      <Group
        title={'Sertifikatą pasirašęs pareigūnas'}
        questions={['Vardas, pavardė', 'Pareigos']}
        answers={[data?.signer?.name || '-', data?.signer?.position || '-']}
      />
    </Container>
  );
};

export default ExportDecision;

const ButtonContainer = styled.div`
  display: flex;
  align-items: end;
  justify-content: end;
`;

const Container = styled.div`
  margin: 16px;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Title = styled.div`
  font-size: 2rem;
  font-weight: bold;
  line-height: 26px;
  letter-spacing: 0px;
  color: #231f20;
  margin-right: 16px;
`;
