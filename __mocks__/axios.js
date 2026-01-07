const mockGet = jest.fn();
const mockPut = jest.fn();
const mockInstance = {
  get: mockGet,
  put: mockPut,
  interceptors: {
    request: { use: jest.fn(), eject: jest.fn() },
    response: { use: jest.fn(), eject: jest.fn() },
  },
  defaults: { headers: { common: {} } }
};

const create = jest.fn(() => mockInstance);

module.exports = {
  create,
  // Helper to access mocks in tests
  _mockInstance: mockInstance,
  _mockGet: mockGet,
  _mockPut: mockPut
};
