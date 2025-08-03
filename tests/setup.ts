// Test setup file for WitnessOS Raycast Extension
// Mocks Raycast API functions for unit testing

import { jest } from '@jest/globals';

// Mock Raycast API modules
const mockRaycastApi = {
  getPreferenceValues: jest.fn(() => ({
    apiToken: 'test_token_123',
    apiBaseUrl: 'https://api.witnessos.space',
    enableCaching: true,
    cacheTimeout: 300,
  })),
  LocalStorage: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
  },
  showToast: jest.fn(),
  Toast: {
    Style: {
      Success: 'success',
      Failure: 'failure',
    },
  },
  List: {
    Item: jest.fn(),
    Section: jest.fn(),
  },
  Action: {
    Push: jest.fn(),
    Pop: jest.fn(),
    OpenInBrowser: jest.fn(),
    CopyToClipboard: jest.fn(),
  },
  ActionPanel: jest.fn(),
  Detail: jest.fn(),
  Form: {
    TextField: jest.fn(),
    TextArea: jest.fn(),
    Dropdown: jest.fn(),
    DatePicker: jest.fn(),
    Checkbox: jest.fn(),
  },
  useNavigation: jest.fn(() => ({
    push: jest.fn(),
    pop: jest.fn(),
  })),
  useCachedState: jest.fn(),
  usePromise: jest.fn(),
};

// Set up module mocks
jest.doMock('@raycast/api', () => mockRaycastApi);

// Mock @raycast/utils
jest.mock('@raycast/utils', () => ({
  useFetch: jest.fn(() => ({
    isLoading: false,
    data: null,
    error: null,
    revalidate: jest.fn()
  })),
  useAI: jest.fn(() => ({
    isLoading: false,
    data: '',
    error: null,
    revalidate: jest.fn()
  }))
}));

// Mock console to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
};

// Mock fetch for API calls
global.fetch = jest.fn() as jest.MockedFunction<typeof fetch>;

// Setup test environment
beforeEach(() => {
  jest.clearAllMocks();
});