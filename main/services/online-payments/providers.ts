import { mercadoPagoProvider } from './adapters/regional';
import { activeCredentialsFor, readOnlinePaymentSettings } from './settings';
import { app } from 'electron';
import { isDemoMode } from '../../demo/runtime';
import type { PaymentProvider } from './types';
import { SimulatorPaymentProvider } from './simulator';

const simulator = new SimulatorPaymentProvider();

export const simulatorAllowed = () => isDemoMode() || app?.isPackaged === false;

/** Fail-closed: only a verified adapter is callable; the simulator exists only in Demo mode or an unpackaged build. */
export function paymentProvider(id: string): PaymentProvider {
  if (id === 'simulator' && simulatorAllowed()) return simulator;
  if (id === 'mercado-pago' && process.env.CS_MP_SANDBOX === '1' && !isDemoMode() && /^\d+$/.test(process.env.MERCADO_PAGO_COLLECTOR_ID ?? '')) {
    const creds = activeCredentialsFor(id);
    const { webhookUrl } = readOnlinePaymentSettings();
    if (creds?.secretKey.startsWith('TEST-') && creds.webhookSecret && webhookUrl) {
      return mercadoPagoProvider({
        ...creds, webhookUrl, merchantAccount: process.env.MERCADO_PAGO_COLLECTOR_ID,
        fetch: (url, options) => fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(10000) }),
      });
    }
  }
  throw Object.assign(new Error('provider_unverified'), { statusCode: 409 });
}

export function resetSimulatorProvider(): void {
  // The singleton intentionally owns checkout state for the life of the process.
  // Demo reset restarts the application, so no mutable production credential is retained here.
}
