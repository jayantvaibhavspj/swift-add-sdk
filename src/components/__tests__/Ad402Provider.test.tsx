import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { Ad402Provider, useAd402Context } from '../Ad402Provider';
import { Ad402Config } from '../../types';

const validConfig: Ad402Config = {
  websiteId: 'test-website-id',
  walletAddress: '0x1234567890123456789012345678901234567890',
};

describe('Ad402Provider', () => {
  describe('Rendering', () => {
    it('should render children when config is valid', () => {
      render(
        <Ad402Provider config={validConfig}>
          <div data-testid="test-child">Test Content</div>
        </Ad402Provider>
      );
      
      expect(screen.getByTestId('test-child')).toBeInTheDocument();
      expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('should render error message when websiteId is missing', () => {
      const invalidConfig: Ad402Config = {
        ...validConfig,
        websiteId: undefined as any,
      };

      render(
        <Ad402Provider config={invalidConfig}>
          <div>Should not render</div>
        </Ad402Provider>
      );

      expect(screen.getByText(/websiteId is required/)).toBeInTheDocument();
      expect(screen.getByText('Ad402 Configuration Error:')).toBeInTheDocument();
    });

    it('should render error message when walletAddress is missing', () => {
      const invalidConfig: Ad402Config = {
        ...validConfig,
        walletAddress: undefined as any,
      };

      render(
        <Ad402Provider config={invalidConfig}>
          <div>Should not render</div>
        </Ad402Provider>
      );

      expect(screen.getByText(/walletAddress is required/)).toBeInTheDocument();
    });

    it('should render error message for invalid wallet address format', () => {
      const invalidConfig: Ad402Config = {
        ...validConfig,
        walletAddress: 'invalid-address',
      };

      render(
        <Ad402Provider config={invalidConfig}>
          <div>Should not render</div>
        </Ad402Provider>
      );

      expect(screen.getByText(/must be a valid Ethereum address/)).toBeInTheDocument();
    });

    it('should render error for wallet address with invalid characters', () => {
      const invalidConfig: Ad402Config = {
        ...validConfig,
        walletAddress: '0xZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ',
      };

      render(
        <Ad402Provider config={invalidConfig}>
          <div>Should not render</div>
        </Ad402Provider>
      );

      expect(screen.getByText(/must be a valid Ethereum address/)).toBeInTheDocument();
    });

    it('should accept uppercase wallet addresses', () => {
      const config: Ad402Config = {
        ...validConfig,
        walletAddress: '0x1234567890ABCDEF1234567890ABCDEF12345678',
      };

      render(
        <Ad402Provider config={config}>
          <div data-testid="test-child">Test Content</div>
        </Ad402Provider>
      );

      expect(screen.getByTestId('test-child')).toBeInTheDocument();
    });
  });

  describe('Context Provider', () => {
    const TestComponent = () => {
      const context = useAd402Context();
      return <div data-testid="context-data">{context.config.websiteId}</div>;
    };

    it('should provide config through context', () => {
      render(
        <Ad402Provider config={validConfig}>
          <TestComponent />
        </Ad402Provider>
      );

      expect(screen.getByTestId('context-data')).toHaveTextContent('test-website-id');
    });

    it('should throw error when useAd402Context is used outside provider', () => {
      const consoleError = jest.spyOn(console, 'error').mockImplementation();

      expect(() => {
        render(<TestComponent />);
      }).toThrow('useAd402Context must be used within an Ad402Provider');

      consoleError.mockRestore();
    });
  });

  describe('Configuration Defaults', () => {
    const TestComponent = () => {
      const { config } = useAd402Context();
      return (
        <div>
          <div data-testid="api-base-url">{config.apiBaseUrl}</div>
          <div data-testid="theme-primary-color">{config.theme?.primaryColor}</div>
          <div data-testid="default-network">{config.payment?.defaultNetwork}</div>
        </div>
      );
    };

    it('should apply default API base URL', () => {
      render(
        <Ad402Provider config={validConfig}>
          <TestComponent />
        </Ad402Provider>
      );

      expect(screen.getByTestId('api-base-url')).toHaveTextContent('https://ad402.io');
    });

    it('should apply default theme values', () => {
      render(
        <Ad402Provider config={validConfig}>
          <TestComponent />
        </Ad402Provider>
      );

      expect(screen.getByTestId('theme-primary-color')).toHaveTextContent('#000000');
    });

    it('should apply default network', () => {
      render(
        <Ad402Provider config={validConfig}>
          <TestComponent />
        </Ad402Provider>
      );

      expect(screen.getByTestId('default-network')).toHaveTextContent('polygon');
    });

    it('should allow custom theme override', () => {
      const configWithTheme: Ad402Config = {
        ...validConfig,
        theme: {
          primaryColor: '#ff0000',
          backgroundColor: '#ffffff',
          textColor: '#000000',
          borderColor: '#cccccc',
          fontFamily: 'Arial',
          borderRadius: 8
        }
      };

      const TestThemeComponent = () => {
        const { config } = useAd402Context();
        return <div data-testid="primary-color">{config.theme?.primaryColor}</div>;
      };

      render(
        <Ad402Provider config={configWithTheme}>
          <TestThemeComponent />
        </Ad402Provider>
      );

      expect(screen.getByTestId('primary-color')).toHaveTextContent('#ff0000');
    });
  });

  describe('Configuration Updates', () => {
    it('should update error when config changes to invalid', async () => {
      const { rerender } = render(
        <Ad402Provider config={validConfig}>
          <div data-testid="test-child">Test Content</div>
        </Ad402Provider>
      );

      expect(screen.getByTestId('test-child')).toBeInTheDocument();

      const invalidConfig: Ad402Config = {
        ...validConfig,
        walletAddress: 'invalid-address',
      };

      rerender(
        <Ad402Provider config={invalidConfig}>
          <div data-testid="test-child">Test Content</div>
        </Ad402Provider>
      );

      await waitFor(() => {
        expect(screen.getByText(/must be a valid Ethereum address/)).toBeInTheDocument();
      });
    });

    it('should clear error when config changes back to valid', async () => {
      const invalidConfig: Ad402Config = {
        ...validConfig,
        walletAddress: 'invalid-address',
      };

      const { rerender } = render(
        <Ad402Provider config={invalidConfig}>
          <div data-testid="test-child">Test Content</div>
        </Ad402Provider>
      );

      expect(screen.getByText(/must be a valid Ethereum address/)).toBeInTheDocument();

      rerender(
        <Ad402Provider config={validConfig}>
          <div data-testid="test-child">Test Content</div>
        </Ad402Provider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle minimum valid config', () => {
      const minimalConfig: Ad402Config = {
        websiteId: 'minimal-id',
        walletAddress: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
      };

      render(
        <Ad402Provider config={minimalConfig}>
          <div data-testid="test-child">Test Content</div>
        </Ad402Provider>
      );

      expect(screen.getByTestId('test-child')).toBeInTheDocument();
    });

    it('should handle empty string website ID', () => {
      const invalidConfig: Ad402Config = {
        websiteId: '',
        walletAddress: validConfig.walletAddress,
      };

      render(
        <Ad402Provider config={invalidConfig}>
          <div>Should not render</div>
        </Ad402Provider>
      );

      // Empty string is falsy, so it should show error
      expect(screen.getByText('Ad402 Configuration Error:')).toBeInTheDocument();
    });

    it('should handle wallet address with mixed case', () => {
      const config: Ad402Config = {
        ...validConfig,
        walletAddress: '0x1a2B3c4d5E6f7A8B9C0d1E2f3A4b5C6d7E8F9a0b',
      };

      render(
        <Ad402Provider config={config}>
          <div data-testid="test-child">Valid Config</div>
        </Ad402Provider>
      );

      expect(screen.getByTestId('test-child')).toBeInTheDocument();
    });

    it('should handle multiple children components', () => {
      render(
        <Ad402Provider config={validConfig}>
          <div data-testid="child-1">Child 1</div>
          <div data-testid="child-2">Child 2</div>
          <div data-testid="child-3">Child 3</div>
        </Ad402Provider>
      );

      expect(screen.getByTestId('child-1')).toBeInTheDocument();
      expect(screen.getByTestId('child-2')).toBeInTheDocument();
      expect(screen.getByTestId('child-3')).toBeInTheDocument();
    });

    it('should maintain context across multiple hook calls', () => {
      const Component1 = () => {
        const { config } = useAd402Context();
        return <div data-testid="comp1">{config.websiteId}</div>;
      };

      const Component2 = () => {
        const { config } = useAd402Context();
        return <div data-testid="comp2">{config.walletAddress}</div>;
      };

      render(
        <Ad402Provider config={validConfig}>
          <Component1 />
          <Component2 />
        </Ad402Provider>
      );

      expect(screen.getByTestId('comp1')).toHaveTextContent('test-website-id');
      expect(screen.getByTestId('comp2')).toHaveTextContent(validConfig.walletAddress);
    });
  });

  describe('API Integration', () => {
    const TestComponent = () => {
      const { apiBaseUrl } = useAd402Context();
      return <div data-testid="api-url">{apiBaseUrl}</div>;
    };

    it('should provide custom API base URL', () => {
      const config: Ad402Config = {
        ...validConfig,
        apiBaseUrl: 'https://custom.api.com',
      };

      render(
        <Ad402Provider config={config}>
          <TestComponent />
        </Ad402Provider>
      );

      expect(screen.getByTestId('api-url')).toHaveTextContent('https://custom.api.com');
    });

    it('should use default API base URL if not provided', () => {
      render(
        <Ad402Provider config={validConfig}>
          <TestComponent />
        </Ad402Provider>
      );

      expect(screen.getByTestId('api-url')).toHaveTextContent('https://ad402.io');
    });
  });
});
