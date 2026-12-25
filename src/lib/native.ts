import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export async function initNativeBridge(onDeepLink?: (path: string) => void) {
  if (!Capacitor.isNativePlatform()) return;

  try {
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#38251D' });
  } catch {
    // StatusBar may not support background color on iOS
  }

  try {
    await SplashScreen.hide();
  } catch {
    // ignore
  }

  // Handle Android hardware back button
  void CapApp.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack && window.history.length > 1) {
      window.history.back();
    } else {
      void CapApp.exitApp();
    }
  });

  // Handle deep links (e.g. bepnha://menu or https://bepnha.vn/order-tracking)
  void CapApp.addListener('appUrlOpen', ({ url }) => {
    try {
      const parsed = new URL(url);
      if (onDeepLink && parsed.pathname) {
        onDeepLink(`${parsed.pathname}${parsed.search}`);
      }
    } catch {
      // ignore malformed URL
    }
  });
}
