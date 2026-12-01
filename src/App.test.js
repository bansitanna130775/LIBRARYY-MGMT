import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  global.fetch = jest.fn(() => new Promise(() => {}));
});

afterEach(() => {
  jest.resetAllMocks();
});

test('shows the library page and add-book form', () => {
  render(<App />);
  expect(
    screen.getByRole('heading', { name: /library management/i })
  ).toBeInTheDocument();
  expect(screen.getByLabelText(/book title/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /add book/i })).toBeInTheDocument();
});

test('shows the API error without claiming the library is empty', async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false,
    json: async () => ({
      message: 'MongoDB is not connected. Check the local .env file.',
    }),
  });

  render(<App />);

  expect(
    await screen.findByText(/MongoDB is not connected/i)
  ).toBeInTheDocument();
  expect(screen.queryByText(/No books yet/i)).not.toBeInTheDocument();
});
