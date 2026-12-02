import styled from 'styled-components';

const CompactTableContainer = styled.div`
  & table tr {
    white-space: normal;
  }

  & table th,
  & table td {
    padding-left: 12px;
    padding-right: 12px;
    max-width: 200px;
    overflow-wrap: break-word;
  }
`;

export default CompactTableContainer;
