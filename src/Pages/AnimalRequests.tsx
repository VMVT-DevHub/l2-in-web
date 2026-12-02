import { Button, SortedColumnsProps, Table } from '@aplinkosministerija/design-system';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import FormSelectModal from '../components/FormSelectModal';
import FullscreenLoader from '../components/FullscreenLoader';
import StatusTag from '../components/StatusTag';
import CompactTableContainer from '../components/CompactTableContainer';
import TableWrapper from '../components/TableWrapper';
import api from '../utils/api';
import { animalRequestColumns } from '../utils/columns';
import { colorsByStatus, SortFields } from '../utils/constants';
import { handleError, truncateList } from '../utils/functions';
import { useTableData } from '../utils/hooks';
import { slugs } from '../utils/routes';
import { animalReasonLabels, animalStatusLabels } from '../utils/text';

const showAllRequests = import.meta.env.VITE_SHOW_ALL_REQUESTS === 'true';

const AnimalRequests = () => {
  const [searchParams] = useSearchParams();
  const [sort, setSort] = useState<string[]>([SortFields.CREATED_AT]);
  const params = Object.fromEntries([...searchParams]);
  const { page, pageSize } = params;
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const sortingFields = {
    no: 'id',
    reason: 'form',
    date: 'createdAt',
    status: 'status',
    actionPlace: 'actionPlace',
    action: 'action',
    submitter: 'createdBy',
  };

  const { data, isLoading: isFormLoading } = useQuery(['animal'], () => api.getAnimalForm(), {
    onError: handleError,
    refetchOnWindowFocus: false,
  });

  const formData = data?.forms;

  const renderStatusTag = (status) =>
    status && <StatusTag label={animalStatusLabels[status]} color={colorsByStatus[status]} />;

  const mapTableData = (item) => {
    const truncatedActionPlace = truncateList(item?.actionPlace);
    const truncatedActionPlaceJA = truncateList(item?.actionPlaceJA);
    const truncatedAction = truncateList(item?.action);
    const truncatedActionEdit = truncateList(item?.actionEdit);
    return {
      id: item.id,
      no: `#${item.id}`,
      reason: animalReasonLabels[item.form],
      date: format(item.createdAt, 'yyyy MM dd'),
      actionPlace: truncatedActionPlace || truncatedActionPlaceJA,
      action: truncatedAction || truncatedActionEdit,
      submitter: `${item.name || ''} ${item.lastName || ''}`,
      status: renderStatusTag(item.status),
      form: item.form,
    };
  };

  const { tableData, loading: isTableLoading } = useTableData({
    name: 'animalRequests',
    endpoint: () => api.getAnimalRequests({ query: {}, page, pageSize, sort }),
    mapData: (list: Request[]) => list?.map((item) => mapTableData(item)),
    dependencyArray: [page, pageSize, sort],
    enabled: !isFormLoading,
  });

  const handleSorting = ({ key, direction, sortBy = ['id'] }: SortedColumnsProps) => {
    const prefix = direction === 'desc' ? '-' : '';
    setSort([`${prefix}${sortingFields[sortBy[0]]}`]);
  };

  if (isFormLoading || isTableLoading) return <FullscreenLoader />;

  return (
    <TableWrapper title={'Valstybinės veterinarinės kontrolės subjektų prašymai'}>
      <TableButtonsRow>
        <TableButtonsInnerRow />
        <Button
          onClick={() => {
            setShowModal(true);
          }}
        >
          {'Naujas prašymas'}
        </Button>
      </TableButtonsRow>
      <CompactTableContainer>
        <Table
          loading={isTableLoading}
          notFoundInfo={{ text: 'Nėra sukurtų prašymų', onClick: () => {} }}
          data={tableData}
          columns={animalRequestColumns}
          onClick={(item: any) => {
            navigate(slugs.animalRequest(item.form, item.id));
          }}
          onColumnSort={handleSorting}
          showPageSizeDropdown={true}
        />
      </CompactTableContainer>
      <FormSelectModal
        title="Naujas valstybinės veterinarinės kontrolės subjekto prašymas"
        onClick={(form) => {
          navigate(slugs.animalRequest(form, 'naujas'));
        }}
        onClose={() => setShowModal(false)}
        isVisible={showModal}
        forms={formData || []}
      />
    </TableWrapper>
  );
};

export default AnimalRequests;

const TableButtonsRow = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 16px;
  margin: 16px 0;
`;

const TableButtonsInnerRow = styled.div`
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
`;
