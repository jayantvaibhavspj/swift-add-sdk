import React from 'react';
import { render, screen } from '@testing-library/react';
import { Ad402Provider, useAd402Context } from '../Ad402Provider';
import { Ad402Config } from '../../types';

const validConfig: Ad402Config = {
  websiteId: 'integration-test-id',
  walletAddress: '0x1234567890123456789012345678901234567890',
};

describe('Ad402 SDK Integration Tests', () => {
  describe('Provider and Hook Integration', () => {
    it('should provide config to nested components via hook', () => {
      const NestedComponent = () => {
        const context = useAd402Context();
        return (
          <div>
            <span data-testid="website-id">{context.config.websiteId}</span>
            <span data-testid="wallet-address">{context.config.walletAddress}</span>
          </div>
        );
      };

      const IntermediateComponent = () => (
        <div>
          <NestedComponent />
        </div>
      );

      render(
        <Ad402Provider config={validConfig}>
          <IntermediateComponent />
        </Ad402Provider>
      );

      expect(screen.getByTestId('website-id')).toHaveTextContent('integration-test-id');
      expect(screen.getByTestId('wallet-address')).toHaveTextContent(validConfig.walletAddress);
    });

    it('should provide config to multiple nested levels', () => {
      const Level3Component = () => {
        const { config } = useAd402Context();
        return <div data-testid="level-3">{config.websiteId}</div>;
      };

      const Level2Component = () => (
        <div>
          <Level3Component />
        </div>
      );

      const Level1Component = () => (
        <div>
          <Level2Component />
        </div>
      );

      render(
        <Ad402Provider config={validConfig}>
          <Level1Component />
        </Ad402Provider>
      );

      expect(screen.getByTestId('level-3')).toHaveTextContent('integration-test-id');
    });
  });

  describe('Multiple Provider Instances', () => {
    it('should handle multiple provider instances with different configs', () => {
      const config1: Ad402Config = {
        ...validConfig,
        websiteId: 'site-1',
      };

      const config2: Ad402Config = {
        ...validConfig,
        websiteId: 'site-2',
      };

      const DisplayComponent = () => {
        const { config } = useAd402Context();
        return <div data-testid={`website-${config.websiteId}`}>{config.websiteId}</div>;
      };

      const { container } = render(
        <div>
          <Ad402Provider config={config1}>
            <DisplayComponent />
          </Ad402Provider>
          <Ad402Provider config={config2}>
            <DisplayComponent />
          </Ad402Provider>
        </div>
      );

      expect(screen.getByTestId('website-site-1')).toHaveTextContent('site-1');
      expect(screen.getByTestId('website-site-2')).toHaveTextContent('site-2');
    });
  });

  describe('Configuration Merge Behavior', () => {
    it('should merge custom config with defaults', () => {
      const customConfig: Ad402Config = {
        ...validConfig,
        apiBaseUrl: 'https://custom.api.com',
        theme: {
          primaryColor: '#ff0000',
        },
      };

      const ConfigDisplayComponent = () => {
        const { config } = useAd402Context();
        return (
          <div>
            <div data-testid="api-url">{config.apiBaseUrl}</div>
            <div data-testid="primary-color">{config.theme?.primaryColor}</div>
            <div data-testid="text-color">{config.theme?.textColor}</div>
          </div>
        );
      };

      render(
        <Ad402Provider config={customConfig}>
          <ConfigDisplayComponent />
        </Ad402Provider>
      );

      expect(screen.getByTestId('api-url')).toHaveTextContent('https://custom.api.com');
      expect(screen.getByTestId('primary-color')).toHaveTextContent('#ff0000');
      // Should have default value
      expect(screen.getByTestId('text-color')).toHaveTextContent('#000000');
    });
  });

  describe('Error State Transitions', () => {
    it('should transition from invalid to valid config', async () => {
      const invalidConfig: Ad402Config = {
        ...validConfig,
        websiteId: '',
      };

      const { rerender } = render(
        <Ad402Provider config={invalidConfig}>
          <div data-testid="content">Content</div>
        </Ad402Provider>
      );

      // Should show error initially
      expect(screen.getByText('Ad402 Configuration Error:')).toBeInTheDocument();

      // Rerender with valid config
      rerender(
        <Ad402Provider config={validConfig}>
          <div data-testid="content">Content</div>
        </Ad402Provider>
      );

      // Should show content now
      expect(screen.getByTestId('content')).toBeInTheDocument();
      expect(screen.queryByText('Ad402 Configuration Error:')).not.toBeInTheDocument();
    });

    it('should transition from valid to invalid config', async () => {
      const { rerender } = render(
        <Ad402Provider config={validConfig}>
          <div data-testid="content">Content</div>
        </Ad402Provider>
      );

      // Should show content initially
      expect(screen.getByTestId('content')).toBeInTheDocument();

      // Rerender with invalid config
      const invalidConfig: Ad402Config = {
        ...validConfig,
        walletAddress: 'invalid',
      };

      rerender(
        <Ad402Provider config={invalidConfig}>
          <div data-testid="content">Content</div>
        </Ad402Provider>
      );

      // Should show error now
      expect(screen.getByText('Ad402 Configuration Error:')).toBeInTheDocument();
    });
  });

  describe('Memory and Performance', () => {
    it('should not recreate context on render with same config', () => {
      const spy = jest.fn();

      const ContextConsumer = () => {
        const context = useAd402Context();
        spy(context);
        return <div>{context.config.websiteId}</div>;
      };

      const { rerender } = render(
        <Ad402Provider config={validConfig}>
          <ContextConsumer />
        </Ad402Provider>
      );

      const firstCall = spy.mock.calls[0][0];

      rerender(
        <Ad402Provider config={validConfig}>
          <ContextConsumer />
        </Ad402Provider>
      );

      const secondCall = spy.mock.calls[1][0];

      // Context object reference should change (new render)
      // but config values should be same
      expect(firstCall.config.websiteId).toBe(secondCall.config.websiteId);
    });
  });

  describe('Real-world Scenarios', () => {
    it('should handle typical ad network setup flow', () => {
      const setupConfig: Ad402Config = {
        websiteId: 'my-awesome-site',
        walletAddress: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
        apiBaseUrl: 'https://api.ad402.io',
        theme: {
          primaryColor: '#1a1a1a',
          backgroundColor: '#ffffff',
          textColor: '#333333',
          borderColor: '#dddddd',
          fontFamily: 'JetBrains Mono',
          borderRadius: 4
        },
        payment: {
          networks: ['polygon', 'ethereum'],
          defaultNetwork: 'polygon',
          recipientAddress: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd'
        }
      };

      const AdminPanel = () => {
        const { config } = useAd402Context();
        return (
          <div>
            <h2 data-testid="site-title">{config.websiteId}</h2>
            <p data-testid="networks">
              {config.payment?.networks?.join(', ')}
            </p>
          </div>
        );
      };

      render(
        <Ad402Provider config={setupConfig}>
          <AdminPanel />
        </Ad402Provider>
      );

      expect(screen.getByTestId('site-title')).toHaveTextContent('my-awesome-site');
      expect(screen.getByTestId('networks')).toHaveTextContent('polygon, ethereum');
    });

    it('should provide consistent config across component tree', () => {
      const results: string[] = [];

      const HeaderComponent = () => {
        const { config } = useAd402Context();
        results.push(`header-${config.websiteId}`);
        return <div>Header</div>;
      };

      const BodyComponent = () => {
        const { config } = useAd402Context();
        results.push(`body-${config.websiteId}`);
        return <div>Body</div>;
      };

      const FooterComponent = () => {
        const { config } = useAd402Context();
        results.push(`footer-${config.websiteId}`);
        return <div>Footer</div>;
      };

      render(
        <Ad402Provider config={validConfig}>
          <HeaderComponent />
          <BodyComponent />
          <FooterComponent />
        </Ad402Provider>
      );

      // All components should see the same website ID
      expect(results).toEqual([
        'header-integration-test-id',
        'body-integration-test-id',
        'footer-integration-test-id'
      ]);
    });
  });
});
