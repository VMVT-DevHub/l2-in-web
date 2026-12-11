/* eslint-disable @typescript-eslint/ban-ts-comment */
import { Button, device, Modal } from '@aplinkosministerija/design-system';
import { ArrayLayoutProps, createAjv, resolveData, toDataPath } from '@jsonforms/core';
import addErrors from 'ajv-errors';
import { JsonForms, useJsonForms } from '@jsonforms/react';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import AddButton from '../components/AddButton';
import { default as Icon, default as Icons, IconName } from '../components/Icons';
import { localizeErrors } from '../utils/localization';
import Ajv from 'ajv';

const ajv = new Ajv({ allErrors: true, useDefaults: true, strict: false });
const formAjv = createAjv({ useDefaults: true, coerceTypes: 'array' });
addErrors(ajv, { keepErrors: true });
addErrors(formAjv, { keepErrors: true });

export const ModalArrayLayout = ({
  uischema,
  path,
  schema,
  visible,
  renderers,
  cells,
  addItem,
  //@ts-expect-error
  handleChange,
  removeItems,
  enabled,
}: ArrayLayoutProps) => {
  const [showModal, setShowModal] = useState(false);
  const [currentIndex, setCurrentIndex] = useState<number | undefined>();
  const [values, setValues] = useState<any>({});
  const [errors, setErrors] = useState<any>([]);
  const ctx = useJsonForms();
  const formData = resolveData(ctx.core?.data, path);

  useEffect(() => {
    if (showModal && errors.length) {
      localizeErrors(errors);
    }
  }, [showModal, errors]);

  if (!visible) return <></>;

  const cardInfo = uischema?.options?.card;
  const { detail, addLabel, modalWidth = '750px' } = uischema.options || {};

  const isCategorization = detail?.type === 'Categorization';

  const handleAddItem = () => {
    setCurrentIndex(formData?.length || 0);
    setValues({});
    setShowModal(true);
  };

  const handleCopyItem = (index: number) => {
    addItem(path, formData[index])();
  };

  const handleRemoveItem = (index: number) => {
    if (removeItems) {
      removeItems(path, [index])();
    }
  };

  const handleSubmit = () => {
    const validate = ajv.compile(schema);
    validate(values);
    const errors = validate?.errors;
    if (errors?.length) {
      localizeErrors(errors);
      setErrors(errors);
    } else if (values?.length) {
      addItem(path, values)();
      setShowModal(false);
    }
  };

  const renderModalContent = () => (
    <>
      {formData?.length > 0 ? (
        <CardContainer>
          {formData?.map((item, i) => {
            const title = resolveData(item, toDataPath(cardInfo?.title?.scope));
            const code = cardInfo?.code ? resolveData(item, toDataPath(cardInfo?.code?.scope)) : '';
            const rightTop = cardInfo.right
              ? resolveData(item, toDataPath(cardInfo?.right?.scope))
              : '';
            const rightTopInfix = cardInfo?.right?.dynamicInfix
              ? resolveData(item, toDataPath(cardInfo?.right?.dynamicInfix.scope))
              : '';
            const rightTopLabel = cardInfo?.right?.label || '';

            return (
              <CardRow>
                <Card
                  key={i}
                  onClick={() => {
                    setCurrentIndex(i);
                    setValues(formData[i] || {});
                    setShowModal(true);
                  }}
                >
                  <CardTopRow>
                    <CardInnerRow>
                      <CardTitle>
                        {title}
                        {code && <CardCode> #{code}</CardCode>}
                      </CardTitle>
                      {cardInfo.top && (
                        <Row>
                          {cardInfo.top.map((info) => {
                            const svg = info?.svg;
                            const value = resolveData(item, toDataPath(info?.scope));

                            const infix = info?.infix
                              ? info.infix
                              : info?.dynamicInfix
                              ? resolveData(item, toDataPath(info.dynamicInfix.scope))
                              : '';

                            if (!value) return <></>;

                            return (
                              <CardTopItem>
                                <ItemIcon src={`data:image/svg+xml;base64,${btoa(svg)}`} />
                                <CardTopItemLabel>
                                  {value} {infix}
                                </CardTopItemLabel>
                              </CardTopItem>
                            );
                          })}
                        </Row>
                      )}
                    </CardInnerRow>

                    {rightTop && (
                      <CardTopRightItem>
                        <CardTopRight>
                          {rightTop}
                          {rightTopInfix}
                        </CardTopRight>
                        <CardBottomItemLabel>{rightTopLabel}</CardBottomItemLabel>
                      </CardTopRightItem>
                    )}
                  </CardTopRow>

                  {cardInfo.top && <Line />}

                  {cardInfo.bottom && (
                    <Row>
                      {cardInfo.bottom.map((info) => {
                        const value = resolveData(item, toDataPath(info?.scope));
                        const label = info.label;

                        if (!value) return <></>;

                        return (
                          <CardBottomItem>
                            <CardBottomItemLabel>{label}</CardBottomItemLabel>
                            <CardBottomItemValue>{value}</CardBottomItemValue>
                          </CardBottomItem>
                        );
                      })}
                    </Row>
                  )}
                </Card>
                {enabled ? (
                  <IconsContainer>
                    <IconContainer onClick={() => handleCopyItem(i)}>
                      <StyledIcon $color={'primary'} name={IconName.copy} />
                    </IconContainer>
                    <IconContainer onClick={() => handleRemoveItem(i)}>
                      <StyledIcon $color={'danger'} name={IconName.deleteItem} />
                    </IconContainer>
                  </IconsContainer>
                ) : (
                  <div />
                )}
              </CardRow>
            );
          })}
        </CardContainer>
      ) : null}

      <Modal visible={showModal}>
        <PopupContainer width={modalWidth}>
          <PopupTopRow>
            <PopupTitle>{addLabel}</PopupTitle>
            <PopupCloseWrapper onClick={() => setShowModal(false)}>
              <CloseIcon name={IconName.close} />
            </PopupCloseWrapper>
          </PopupTopRow>
          {isCategorization ? (
            <JsonForms
              config={{
                submitForm: () => {
                  if (typeof currentIndex !== 'undefined') {
                    handleChange(`${path}.${currentIndex}`, values);
                    setShowModal(false);
                  } else {
                    handleSubmit();
                  }
                },
                rootData: { ...ctx.core?.data, ...values },
              }}
              onChange={({ data }) => {
                setValues(data);
              }}
              uischema={detail}
              //@ts-ignore
              schema={{ ...schema, definitions: ctx.core?.schema.definitions }}
              cells={cells}
              renderers={renderers!}
              data={values}
              ajv={formAjv}
              readonly={!enabled}
              additionalErrors={errors}
            />
          ) : (
            <>
              <JsonForms
                onChange={({ data, errors }) => {
                  setValues(data);
                  setErrors(errors);
                }}
                config={{
                  rootData: { ...ctx.core?.data, ...values },
                }}
                //@ts-ignore
                uischema={{ type: 'Category', elements: detail.elements || [detail] }}
                //@ts-ignore
                schema={{ ...schema, definitions: ctx.core?.schema.definitions }}
                cells={cells}
                renderers={renderers!}
                data={values}
                ajv={formAjv}
                readonly={!enabled}
                additionalErrors={errors}
              />
              <Button
                disabled={!!Object.keys(errors).length}
                onClick={() => {
                  if (typeof currentIndex !== 'undefined') {
                    handleChange(`${path}.${currentIndex}`, values);
                    setShowModal(false);
                  } else {
                    handleSubmit();
                  }
                }}
              >
                Pateikti
              </Button>
            </>
          )}
        </PopupContainer>
      </Modal>
    </>
  );

  return (
    <MainContainer>
      {renderModalContent()}
      {enabled && <AddButton onClick={handleAddItem}>+ {addLabel}</AddButton>}
    </MainContainer>
  );
};

const PopupContainer = styled.div<{ width?: string }>`
  background-color: white;
  border: 1px solid #dfdfdf;
  border-radius: 4px;
  position: relative;
  height: fit-content;
  min-width: 440px;
  width: ${({ width }) => width};
  padding: 20px;
  max-width: 95vw;

  background-color: white;
  flex-basis: auto;
  margin: auto;

  @media ${device.mobileL} {
    min-width: 100%;
    min-height: 100%;
    border-radius: 0px;
  }
`;

const PopupTopRow = styled.div`
  display: flex;
  justify-content: space-between;
`;

const PopupCloseWrapper = styled.div`
  padding: 3px;
  cursor: pointer;
`;

const PopupTitle = styled.div`
  font-size: 1.4rem;
  font-weight: 600;
  color: black;
  line-height: 24px;
  margin-bottom: 20px;
`;

const CardTitle = styled.div`
  font-size: 1.6rem;
  font-weight: 600;
  line-height: 19.36px;
  color: black;
`;

const CardTopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Row = styled.div`
  display: flex;
  gap: 16px;
  @media ${device.mobileL} {
    flex-direction: column;
  }
`;

const ItemIcon = styled.img``;

const CardTopItemLabel = styled.div`
  font-size: 1.4rem;
  font-weight: 400;
`;

const CardTopRight = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: #003d2b;
`;

const CardTopRightItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
`;

const Line = styled.div`
  background-color: #eaeaef;
  width: 100%;
  height: 1px;
`;

const CardTopItem = styled.div`
  display: flex;
  gap: 8px;
  color: #4b5565;
`;

const CardBottomItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const CardBottomItemLabel = styled.div`
  font-size: 1.2rem;
  font-weight: 400;
  color: #8e93a2;
`;

const CardBottomItemValue = styled.div`
  font-size: 1.2rem;
  font-weight: 400;
  color: #344054;
`;

const CardCode = styled.span`
  font-size: 1.6rem;
  font-weight: 600;
  color: #636a7a;
`;

const IconsContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
`;

const IconContainer = styled.div`
  margin: 0 0 10px 0px;
  display: flex;
  justify-content: space-between;
  cursor: pointer;
`;

const CloseIcon = styled(Icons)`
  width: 25px;
  height: 25px;
`;

const CardInnerRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Card = styled.div`
  background-color: white;
  padding: 16px;
  border-radius: 4px;
  border: 1px solid #eaeaef;
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
`;

const CardRow = styled.div`
  display: grid;
  grid-template-columns: repeat(1, 2fr) 50px;
  gap: 8px;
`;

const CardContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const MainContainer = styled.div`
  display: grid;
  flex-direction: column;
  gap: 16px;
`;

const StyledIcon = styled(Icon)<{ $color: string }>`
  color: ${({ theme, $color }) => theme.colors[$color]};
  font-size: 2rem;
`;

export default ModalArrayLayout;
