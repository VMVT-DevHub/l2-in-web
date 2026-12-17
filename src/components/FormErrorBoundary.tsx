import { Component, ErrorInfo, ReactNode } from 'react';
import styled from 'styled-components';
import BackButton from './BackButton';

interface FormErrorBoundaryProps {
  backRoute?: string;
  children: ReactNode;
}

interface FormErrorBoundaryState {
  hasError: boolean;
}

class FormErrorBoundary extends Component<FormErrorBoundaryProps, FormErrorBoundaryState> {
  state: FormErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): FormErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Form rendering failed', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <Container>
        <BackButton backRoute={this.props.backRoute} />
        <Title>Prašymo nepavyko atvaizduoti</Title>
        <Text>
          Šis prašymas sukurtas pagal ankstesnę formos versiją ir nebegali būti atvaizduotas.
          Prašome sukurti naują prašymą.
        </Text>
      </Container>
    );
  }
}

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 2rem;
`;

const Text = styled.p`
  margin: 0;
  font-size: 1.6rem;
`;

export default FormErrorBoundary;
