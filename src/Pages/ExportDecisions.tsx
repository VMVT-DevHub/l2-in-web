import { Table } from '@aplinkosministerija/design-system';
import { format } from 'date-fns';
import { useNavigate, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import CompactTableContainer from '../components/CompactTableContainer';
import FullscreenLoader from '../components/FullscreenLoader';
import TableWrapper from '../components/TableWrapper';
import { ExportDecisionListItem } from '../types';
import api from '../utils/api';
import { exportDecisionColumns } from '../utils/columns';
import { useTableData } from '../utils/hooks';
import { slugs } from '../utils/routes';

const ExportDecisions = () => {
  const [searchParams] = useSearchParams();
  const params = Object.fromEntries([...searchParams]);
  const { page, pageSize } = params;
  const navigate = useNavigate();

  const mapTableData = (item: ExportDecisionListItem) => ({
    id: item.id,
    no: item.no || '-',
    date: item.date ? format(new Date(item.date), 'yyyy-MM-dd') : '-',
    receiverName: item.receiverName || '-',
    destinationCountry: item.destinationCountry || '-',
    purpose: item.purpose || '-',
    issuePlace: item.issuePlace || '-',
  });

  const { tableData, loading } = useTableData({
    name: 'exportDecisions',
    endpoint: () => api.getExportDecisions({ page, pageSize }),
    mapData: (list: ExportDecisionListItem[]) => list?.map((item) => mapTableData(item)),
    dependencyArray: [page, pageSize],
  });

  if (loading) return <FullscreenLoader />;

  return (
    <TableWrapper title={'Sertifikatai'}>
      <TableButtonsRow />
      <CompactTableContainer>
        <Table
          loading={loading}
          notFoundInfo={{ text: 'Nėra išduotų sertifikatų', onClick: () => {} }}
          data={tableData}
          columns={exportDecisionColumns}
          onClick={(item: any) => {
            navigate(slugs.exportDecision(item.id));
          }}
          showPageSizeDropdown={true}
        />
      </CompactTableContainer>
    </TableWrapper>
  );
};

export default ExportDecisions;

const TableButtonsRow = styled.div`
  width: 100%;
  margin: 16px 0;
`;
