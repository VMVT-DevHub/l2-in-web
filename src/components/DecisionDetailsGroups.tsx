import { ReactNode } from 'react';
import styled from 'styled-components';
import { DecisionSgpDetails, Pasarai79Veikla } from '../types';

const joinCodeAndName = (code?: string | null, name?: string | null) =>
  [code, name].filter(Boolean).join(' – ') || '-';

const toArray = <T,>(value?: T | T[] | null): T[] =>
  !value ? [] : Array.isArray(value) ? value : [value];

const numbered = (label: string, index: number, total: number) =>
  total > 1 ? `${label} ${index + 1}` : label;

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <Main>
    <GroupTitle>{title}</GroupTitle>
    <GroupContainer>{children}</GroupContainer>
  </Main>
);

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <RowContainer>
    <Question>{label}</Question>
    <Answer>{children || '-'}</Answer>
  </RowContainer>
);

const DecisionDetailsGroups = ({ details }: { details?: DecisionSgpDetails | null }) => {
  const sgp = details?.sgp;
  const sgpVeiklos = sgp?.veiklos || [];
  const pasarai68 = toArray(details?.pasarai68);
  const pasarai79 = toArray<Pasarai79Veikla>(details?.pasarai79);

  return (
    <>
      {sgpVeiklos.length > 0 && (
        <Section title={'Šalutinių gyvūninių produktų veiklos'}>
          {sgpVeiklos.map((veikla, index) => (
            <Block key={`${veikla.kodas}-${index}`}>
              <Row label={numbered('Veikla', index, sgpVeiklos.length)}>
                {joinCodeAndName(veikla.kodas, veikla.pavadinimas)}
              </Row>
              <Row label={'Kategorija'}>{veikla.kategorija || sgp?.kategorija}</Row>
              <Row label={'Šalutiniai gyvūniniai produktai'}>
                {!!veikla.santrumpos?.length && (
                  <List>
                    {veikla.santrumpos.map((santrumpa, i) => (
                      <li key={`${santrumpa.kodas}-${i}`}>
                        {joinCodeAndName(santrumpa.kodas, santrumpa.pavadinimas)}
                        {santrumpa.rusis && <Secondary>Rūšis: {santrumpa.rusis}</Secondary>}
                      </li>
                    ))}
                  </List>
                )}
              </Row>
            </Block>
          ))}
        </Section>
      )}

      {pasarai68.length > 0 && (
        <Section title={'Pašarų su ŠGP gaminiais veiklos detalizacija'}>
          {pasarai68.map((veikla, index) => (
            <Block key={`${veikla.santrumpa}-${index}`}>
              <Row label={numbered('Veikla', index, pasarai68.length)}>
                {joinCodeAndName(veikla.santrumpa, veikla.aprasymas)}
              </Row>
              <Row label={'Gamybos tipas'}>{veikla.gamybos_tipas}</Row>
              <Row label={'Produktai'}>
                {!!veikla.produktai?.length && (
                  <List>
                    {veikla.produktai.map((produktas, i) => (
                      <li key={`${produktas.kodas}-${i}`}>
                        {joinCodeAndName(produktas.kodas, produktas.pavadinimas)}
                        {produktas.gauti_is_gyvunu && (
                          <Secondary>Gauti iš gyvūnų: {produktas.gauti_is_gyvunu}</Secondary>
                        )}
                      </li>
                    ))}
                  </List>
                )}
              </Row>
            </Block>
          ))}
        </Section>
      )}

      {pasarai79.length > 0 && (
        <Section title={'Pašarų su ŠGP gaminiais veiklos detalizacija'}>
          {pasarai79.map((veikla, index) => (
            <Block key={`${veikla.veikla}-${index}`}>
              <Row label={numbered('Veikla', index, pasarai79.length)}>{veikla.veikla}</Row>
              <Row label={'Santrumpa'}>{veikla.santrumpa}</Row>
              <Row label={'Skirti gyvūnams'}>{veikla.skirti_gyvunai}</Row>
              <Row label={'Gauti iš gyvūnų'}>{veikla.gauti_is_gyvunu}</Row>
            </Block>
          ))}
        </Section>
      )}
    </>
  );
};

export default DecisionDetailsGroups;

const Main = styled.div`
  display: flex;
  margin-top: 32px;
  gap: 20px;
`;

const GroupTitle = styled.p`
  font-weight: bold;
  width: 20%;
  margin: 0;
`;

const GroupContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  border: 1px solid #e5e7eb;
  padding: 32px;
  width: 80%;
  color: #4a4d5a;
  font-size: 1.4rem;
`;

const Block = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;

  & + & {
    padding-top: 16px;
    border-top: 1px solid #e5e7eb;
  }
`;

const RowContainer = styled.div`
  display: flex;
`;

const Question = styled.p`
  width: 50%;
  margin: 0;
`;

const Answer = styled.div`
  width: 50%;
`;

const List = styled.ul`
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Secondary = styled.span`
  display: block;
  color: #697586;
`;
