import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../src/App';

describe('PhishGuard AI UI integration', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('renders the Home page with headline and URL input', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Detect Threats\./i);
    expect(screen.getByLabelText('URL to scan')).toBeInTheDocument();
  });

  it('scans a URL from Home and navigates to the Security Analysis Report', () => {
    render(<App />);
    const input = screen.getByLabelText('URL to scan');
    fireEvent.change(input, {
      target: { value: 'http://192.168.45.12/secure-login/verify-account/update.php' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Scan Now/i }));

    expect(screen.getByText('Security Analysis Report')).toBeInTheDocument();
    expect(screen.getAllByText(/192\.168\.45\.12/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Heuristic URL Indicators/i)).toBeInTheDocument();

    // Switch recommendations to Tamil
    fireEvent.click(screen.getByRole('button', { name: /Tamil/i }));
    expect(screen.getAllByText(/இணையதளத்தில்|டொமைன்|URL/).length).toBeGreaterThan(0);
  });

  it('updates Dashboard and Scan History from LocalStorage', () => {
    window.history.pushState({}, '', '/scanner');
    render(<App />);

    const input = screen.getByLabelText('URL to scan');
    fireEvent.change(input, { target: { value: 'https://www.wikipedia.org' } });
    fireEvent.click(screen.getByRole('button', { name: /Scan Now/i }));

    expect(screen.getByText('Security Analysis Report')).toBeInTheDocument();

    // Navigate to History via sidebar link
    fireEvent.click(screen.getAllByRole('link', { name: /Scan History/i })[0]);
    expect(screen.getByText('www.wikipedia.org')).toBeInTheDocument();
  });

  it('renders Model Performance, Awareness, Bulk Scanner, and About pages', async () => {
    render(<App />);

    fireEvent.click(screen.getAllByRole('link', { name: /Model Performance/i })[0]);
    expect(
      await screen.findByText(/Model Performance & Evaluation/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();
    expect(screen.getByText(/96\.98%/)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('link', { name: /Security Awareness/i })[0]);
    expect(
      await screen.findByText(/Cybersecurity & Phishing Awareness/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('link', { name: /Bulk CSV Scanner/i })[0]);
    expect(
      await screen.findByText(/Bulk CSV URL Scanner/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('link', { name: /About Project/i })[0]);
    expect(
      await screen.findByText(
        /PhishGuard AI — AI-Powered Phishing Website Detection System/i,
        {},
        { timeout: 5000 }
      )
    ).toBeInTheDocument();
  });
});
