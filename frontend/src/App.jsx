// App Bridge 4 initialization is handled via script tag in index.html.
// Navigation is managed here via the NavMenu component.
import { NavMenu } from '@shopify/app-bridge-react';
import { AppProvider, Page, Card, Text, BlockStack, Banner } from '@shopify/polaris';
import translations from '@shopify/polaris/locales/en.json';

function App() {
  return (
    <AppProvider i18n={translations}>
      <NavMenu>
        <a href="/" rel="home">Home</a>
      </NavMenu>
      <Page title="Shopify Serverless App">
        <BlockStack gap="500">
          <Banner title="Welcome to your new Shopify App" tone="success">
            <p>This is a serverless app powered by SST, React, and Polaris.</p>
          </Banner>

          <Card>
            <BlockStack gap="200">
              <Text as="h2" variant="headingMd">Next Steps</Text>
              <Text as="p">
                Edit <code>packages/functions/src/api.ts</code> to update the backend logic.<br />
                Edit <code>frontend/src/App.jsx</code> to update this UI.
              </Text>
            </BlockStack>
          </Card>
        </BlockStack>
      </Page>
    </AppProvider>
  );
}

export default App;
